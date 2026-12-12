import { beforeEach, expect, test } from "bun:test";

import { installMocks, json, resetState, state, workspace } from "./helpers";

installMocks();
const { GET } = await import("../../src/app/api/workspaces/[workspaceId]/projects/route");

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
