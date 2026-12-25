import { beforeEach, expect, test } from "bun:test";

import { commitRequests, committedFiles, githubWithFiles, installMocks, json, post, resetState, state, workspace } from "./helpers";

installMocks();
const { GET, POST } = await import("../../src/app/api/workspaces/[workspaceId]/projects/route");

const OLD_HEAD = "a".repeat(40);
const REMOTE_HEAD = "b".repeat(40);
const params = (workspaceId = "ws-1") => ({ params: Promise.resolve({ workspaceId }) });

const repository = {
	name: "sketchflow-workspace",
	full_name: "octo/sketchflow-workspace",
	private: false,
	default_branch: "main",
	owner: { login: "octo" },
};

const metadata = {
	schemaVersion: 1,
	updatedAt: "2026-12-01T00:00:00.000Z",
	workspace: { owner: "octo", repo: "sketchflow-workspace", defaultBranch: "main" },
	projects: [
		{
			id: "diagram",
			title: "Diagram",
			visibility: "public",
			updatedAt: "2026-12-01T00:00:00.000Z",
			projectFile: "projects/diagram/project.json",
			defaultSketch: "projects/diagram/sketches/system-map.excalidraw.json",
			sketches: [
				{
					id: "system-map",
					title: "System Map",
					file: "projects/diagram/sketches/system-map.excalidraw.json",
				},
			],
			docs: { notes: "projects/diagram/docs/notes.md" },
			sharing: { enabled: true, embed: true },
		},
	],
};

beforeEach(resetState);

test("returns the live public branch head when project metadata already exists", async () => {
	state.workspaces = [{ ...workspace, latestCommitSha: OLD_HEAD }];
	state.githubHandler = (method, path) => {
		if (method === "GET" && path === "/repos/octo/sketchflow-workspace") return json(repository);
		if (method === "GET" && path === "/octo/sketchflow-workspace/main/projects/projects-metadata.json") {
			return json(metadata);
		}
		if (method === "GET" && path === "/repos/octo/sketchflow-workspace/git/ref/heads/main") {
			return json({ object: { sha: REMOTE_HEAD, type: "commit" } });
		}
		return json({ message: "Not Found" }, 404);
	};

	const response = await GET(
		new Request("https://sketchflow.space/api/workspaces/ws-1/projects"),
		params(),
	);
	const body = (await response.json()) as {
		workspace: { latestCommitSha: string };
		projects: { id: string }[];
	};

	expect(response.status).toBe(200);
	expect(body.projects.map((project) => project.id)).toEqual(["diagram"]);
	expect(body.workspace.latestCommitSha).toBe(REMOTE_HEAD);
	expect(body.workspace.latestCommitSha).not.toBe(OLD_HEAD);
	expect(state.github.some((call) => call.path === "/repos/octo/sketchflow-workspace/git/ref/heads/main")).toBe(true);
});

const INDEX = "projects/projects-metadata.json";
const list = () => GET(new Request("https://sketchflow.space/api/workspaces/ws-1/projects"), params());
const write = (body: unknown, headers?: Record<string, string>) => POST(post("/api/workspaces/ws-1/projects", body, headers), params());
const withIndex = githubWithFiles((path) => (path === INDEX ? JSON.stringify(metadata) : undefined));

test("answers 401 or 404 instead of listing another user's workspace", async () => {
	for (const [userId, status] of [["someone-else", 404], [null, 401]] as const) {
		state.userId = userId;
		expect((await list()).status).toBe(status);
	}
	expect(state.github).toHaveLength(0);
});

test("answers 400 when the projects index is not valid JSON", async () => {
	state.githubHandler = githubWithFiles((path) => (path === INDEX ? "{ not json" : undefined));
	const response = await list();
	expect(response.status).toBe(400);
	expect(((await response.json()) as { error: string }).error).toBe(`${INDEX} is not valid JSON`);

	expect((await write({ mode: "create", title: "Plan" })).status).toBe(400);
	expect(commitRequests()).toHaveLength(0);
});

test("creates a project and adds it to the index", async () => {
	state.githubHandler = withIndex;
	const response = await write({ mode: "create", title: "Road Map" });
	const body = (await response.json()) as { projects: { id: string }[]; commit: { sha: string } };

	expect(response.status).toBe(200);
	expect(body.projects.map((project) => project.id).sort()).toEqual(["diagram", "road-map"]);
	expect(state.events).toMatchObject([{ eventType: "project_created", commitSha: "b".repeat(40) }]);

	const files = committedFiles();
	expect(Object.keys(files).sort()).toEqual([
		INDEX,
		"projects/road-map/assets/.gitkeep",
		"projects/road-map/docs/notes.md",
		"projects/road-map/exports/.gitkeep",
		"projects/road-map/project.json",
		"projects/road-map/sketches/system-map.excalidraw.json",
		"projects/road-map/state.json",
	]);
	expect(JSON.parse(files["projects/road-map/project.json"])).toMatchObject({ id: "road-map", title: "Road Map", visibility: "public" });
});

test("does not create a project over an existing one or outside its folder", async () => {
	state.githubHandler = withIndex;
	for (const projectId of ["diagram", "..", "a/b"]) {
		expect((await write({ mode: "create", title: "Plan", projectId })).status).toBe(400);
	}
	expect(commitRequests()).toHaveLength(0);
});

test("answers 401, 403 and 404 to a write before reading GitHub", async () => {
	expect((await write({ mode: "create" }, { origin: "https://evil.example" })).status).toBe(403);
	state.userId = "someone-else";
	expect((await write({ mode: "create" })).status).toBe(404);
	state.userId = null;
	expect((await write({ mode: "create" })).status).toBe(401);
	expect(state.github).toHaveLength(0);
});

const source = { ...workspace, id: "ws-2", stackUserId: "someone-else", repoOwner: "ada", repoName: "maps" };
const fork = { mode: "fork", sourceWorkspaceId: "ws-2", sourceProjectId: "atlas" };
const sourceFiles: Record<string, string> = {
	"projects/atlas/project.json": JSON.stringify({
		title: "Atlas",
		defaultSketch: "projects/atlas/sketches/city.excalidraw.json",
		sketches: [{ id: "world" }, { id: "city", title: "City" }],
	}),
	"projects/atlas/sketches/world.excalidraw.json": '{"elements":["world"]}',
	"projects/atlas/sketches/city.excalidraw.json": '{"elements":["city"]}',
	"projects/atlas/docs/notes.md": "# Atlas notes\n",
};

test("forks a public project into the user's own workspace", async () => {
	state.workspaces = [workspace, source];
	state.githubHandler = githubWithFiles((path, _ref, repo) =>
		repo === "ada/maps" ? sourceFiles[path] : path === INDEX ? JSON.stringify(metadata) : undefined,
	);
	const response = await write({ ...fork, targetProjectId: "my-atlas" });

	expect(response.status).toBe(200);
	const writes = commitRequests();
	expect(writes.length).toBeGreaterThan(0);
	expect(writes.every((call) => call.path.startsWith("/repos/octo/sketchflow-workspace/"))).toBe(true);

	const files = committedFiles();
	expect(JSON.parse(files["projects/my-atlas/project.json"])).toMatchObject({
		id: "my-atlas",
		title: "Atlas",
		defaultSketch: "projects/my-atlas/sketches/city.excalidraw.json",
	});
	expect(JSON.parse(files["projects/my-atlas/sketches/world.excalidraw.json"])).toEqual({ elements: ["world"] });
	expect(files["projects/my-atlas/docs/notes.md"]).toBe("# Atlas notes\n");
	expect((JSON.parse(files[INDEX]) as typeof metadata).projects.map((project) => project.id).sort()).toEqual(["diagram", "my-atlas"]);
});

test("does not fork from a private or unknown workspace", async () => {
	state.githubHandler = withIndex;
	state.workspaces = [workspace, { ...source, visibility: "private" } as unknown as typeof workspace];
	expect((await write(fork)).status).toBe(400);
	state.workspaces = [workspace];
	expect((await write(fork)).status).toBe(404);

	expect(state.github.some((call) => call.path.includes("/maps/"))).toBe(false);
	expect(commitRequests()).toHaveLength(0);
});

test("answers 400 when the project to fork holds malformed JSON or unsafe sketch ids", async () => {
	state.workspaces = [workspace, source];
	const broken: Record<string, string>[] = [
		{ "projects/atlas/project.json": "{ not json" },
		{ "projects/atlas/sketches/city.excalidraw.json": "{ not json" },
		{ "projects/atlas/project.json": JSON.stringify({ sketches: [{ id: "../../other" }] }) },
	];
	for (const change of broken) {
		const files: Record<string, string> = { ...sourceFiles, ...change };
		state.githubHandler = githubWithFiles((path, _ref, repo) => (repo === "ada/maps" ? files[path] : undefined));
		expect((await write(fork)).status).toBe(400);
	}
	expect(commitRequests()).toHaveLength(0);
});
