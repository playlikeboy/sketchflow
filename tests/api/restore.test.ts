import { beforeEach, expect, test } from "bun:test";

import { commitRequests, committedFiles, githubWithFiles, installMocks, post, resetState, state, workspace } from "./helpers";

installMocks();
const { POST } = await import("../../src/app/api/workspaces/[workspaceId]/projects/[projectId]/restore/route");

const OLD = "1234567";
const params = (workspaceId = "ws-1", projectId = "demo") => ({ params: Promise.resolve({ workspaceId, projectId }) });
const restore = (body: unknown = { sourceCommitSha: OLD }, context = params(), headers?: Record<string, string>) =>
	POST(post("/api/workspaces/ws-1/projects/demo/restore", body, headers), context);

const project = {
	id: "demo",
	title: "Demo as it was",
	defaultSketch: "projects/demo/sketches/flow.excalidraw.json",
	docs: { notes: "projects/demo/docs/notes.md" },
};
const filesAtOldCommit = {
	"projects/demo/project.json": JSON.stringify(project),
	"projects/demo/sketches/flow.excalidraw.json": '{"elements":["old"]}',
	"projects/demo/docs/notes.md": "# Old notes\n",
};

beforeEach(() => {
	resetState();
	// The rate limiter counts writes per user, so these tests do not share the owner of the others.
	state.userId = "restore-owner";
	state.workspaces = [{ ...workspace, stackUserId: "restore-owner" }];
});

test("commits the old files on top of the branch and keeps the other projects", async () => {
	state.githubHandler = githubWithFiles((path, ref) =>
		path === "projects/projects-metadata.json"
			? JSON.stringify({ schemaVersion: 1, projects: [{ id: "demo", title: "Demo now" }, { id: "other", title: "Other" }] })
			: ref === OLD
				? filesAtOldCommit[path as keyof typeof filesAtOldCommit]
				: undefined,
	);
	const response = await restore();
	const body = (await response.json()) as { commit: { sha: string } };

	expect(response.status).toBe(200);
	expect(body.commit.sha).toBe("b".repeat(40));
	expect(state.events.map((event) => event.eventType)).toEqual(["project_restore"]);

	const files = committedFiles();
	expect(Object.keys(files).sort()).toEqual([...Object.keys(filesAtOldCommit), "projects/projects-metadata.json"].sort());
	for (const [path, content] of Object.entries(filesAtOldCommit)) {
		expect(files[path]).toBe(content);
	}
	const index = JSON.parse(files["projects/projects-metadata.json"]) as { projects: { id: string; title: string }[] };
	expect(index.projects.map(({ id, title }) => [id, title]).sort()).toEqual([
		["demo", "Demo as it was"],
		["other", "Other"],
	]);
});

test("refuses paths outside the project's folder", async () => {
	const outside = [
		{ defaultSketch: "projects/other/sketches/flow.excalidraw.json" },
		{ defaultSketch: "projects/demo/../other/project.json" },
		{ docs: { notes: ".github/workflows/deploy.yml" } },
		{ docs: { notes: "projects/demo-two/docs/notes.md" } },
	];
	for (const change of outside) {
		state.githubHandler = githubWithFiles((path) =>
			path === "projects/demo/project.json" ? JSON.stringify({ ...project, ...change }) : "{}",
		);
		expect((await restore()).status).toBe(400);
	}
	expect(commitRequests()).toHaveLength(0);
	expect(state.events).toHaveLength(0);
});

test("answers 400 when project.json at that commit is not a JSON object", async () => {
	for (const content of ["{ not json", "[]"]) {
		state.githubHandler = githubWithFiles((path) => (path === "projects/demo/project.json" ? content : undefined));
		expect((await restore()).status).toBe(400);
	}
	expect(commitRequests()).toHaveLength(0);
});

test("answers 400 when the current projects index is malformed, without overwriting it", async () => {
	state.githubHandler = githubWithFiles((path) =>
		path === "projects/projects-metadata.json" ? "{ not json" : filesAtOldCommit[path as keyof typeof filesAtOldCommit],
	);
	expect((await restore()).status).toBe(400);
	expect(commitRequests()).toHaveLength(0);
});

test("rejects a malformed commit id or project id before reading GitHub", async () => {
	expect((await restore({ sourceCommitSha: "main" })).status).toBe(400);
	expect((await restore({})).status).toBe(400);
	expect((await restore(undefined, params("ws-1", ".."))).status).toBe(400);
	expect(state.github).toHaveLength(0);
});

test("answers 401, 403 and 404 before reading GitHub", async () => {
	expect((await restore(undefined, params(), { origin: "https://evil.example" })).status).toBe(403);
	state.userId = "someone-else";
	expect((await restore()).status).toBe(404);
	state.userId = null;
	expect((await restore()).status).toBe(401);
	expect(state.github).toHaveLength(0);
});
