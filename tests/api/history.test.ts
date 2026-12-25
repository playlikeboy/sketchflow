import { beforeEach, expect, test } from "bun:test";

import { githubWithFiles, installMocks, json, resetState, state } from "./helpers";

installMocks();
const { GET: listHistory } = await import("../../src/app/api/workspaces/[workspaceId]/projects/[projectId]/history/route");
const { GET: readCommit } = await import("../../src/app/api/workspaces/[workspaceId]/projects/[projectId]/history/[commitSha]/route");

const SHA = "1234567";
const request = () => new Request("https://sketchflow.space/api/workspaces/ws-1/projects/demo/history");
const list = (projectId = "demo") => listHistory(request(), { params: Promise.resolve({ workspaceId: "ws-1", projectId }) });
const read = (commitSha = SHA, projectId = "demo") =>
	readCommit(request(), { params: Promise.resolve({ workspaceId: "ws-1", projectId, commitSha }) });

beforeEach(resetState);

test("lists the commits that touched the project's folder", async () => {
	const queries: string[] = [];
	state.githubHandler = (_method, path) => {
		queries.push(path);
		return json([
			{
				sha: "a".repeat(40),
				html_url: "https://github.com/octo/x/commit/a",
				commit: { message: "Update notes", author: { name: "Octo", date: "2026-12-01T00:00:00Z" } },
			},
			{ sha: "b".repeat(40), author: { login: "octo" } },
		]);
	};
	const response = await list();
	const { commits } = (await response.json()) as { commits: Record<string, string>[] };

	expect(response.status).toBe(200);
	expect(queries).toEqual(["/repos/octo/sketchflow-workspace/commits?path=projects%2Fdemo"]);
	expect(commits[0]).toEqual({
		sha: "a".repeat(40),
		message: "Update notes",
		authorName: "Octo",
		authorDate: "2026-12-01T00:00:00Z",
		htmlUrl: "https://github.com/octo/x/commit/a",
	});
	expect(commits[1]).toMatchObject({ message: "No commit message", authorName: "octo", htmlUrl: "" });
});

test("returns the project, sketch and notes as they were at a commit", async () => {
	const project = { defaultSketch: "projects/demo/sketches/flow.excalidraw.json", docs: { notes: "projects/demo/docs/old.md" } };
	const files: Record<string, string> = {
		"projects/demo/project.json": JSON.stringify(project),
		"projects/demo/sketches/flow.excalidraw.json": '{"elements":[]}',
		"projects/demo/docs/old.md": "# Old – notes\n",
	};
	state.githubHandler = githubWithFiles((path, ref) => (ref === SHA ? files[path] : undefined));
	const response = await read();

	expect(response.status).toBe(200);
	expect(await response.json()).toEqual({ project, sketch: { elements: [] }, notes: "# Old – notes\n" });
});

test("returns empty values for files that did not exist yet", async () => {
	const response = await read();
	expect(response.status).toBe(200);
	expect(await response.json()).toEqual({ project: null, sketch: null, notes: "" });
});

test("answers 400 for malformed JSON in the repository", async () => {
	for (const broken of ["projects/demo/project.json", "projects/demo/sketches/system-map.excalidraw.json"]) {
		state.githubHandler = githubWithFiles((path) => (path === broken ? "{ not json" : undefined));
		expect((await read()).status).toBe(400);
	}
});

test("does not read files outside the project's folder", async () => {
	for (const change of [{ defaultSketch: "projects/other/project.json" }, { docs: { notes: "README.md" } }]) {
		state.github = [];
		state.githubHandler = githubWithFiles((path) => (path === "projects/demo/project.json" ? JSON.stringify(change) : "{}"));
		expect((await read()).status).toBe(400);
		expect(state.github).toHaveLength(1);
	}
});

test("rejects invalid ids before reading GitHub", async () => {
	expect((await list("..")).status).toBe(400);
	expect((await read(SHA, "..")).status).toBe(400);
	expect((await read("main")).status).toBe(400);
	expect(state.github).toHaveLength(0);
});

test("needs a signed-in user and hides another user's workspace", async () => {
	for (const [userId, status] of [["someone-else", 404], [null, 401]] as const) {
		state.userId = userId;
		expect((await list()).status).toBe(status);
		expect((await read()).status).toBe(status);
	}
	expect(state.github).toHaveLength(0);
});
