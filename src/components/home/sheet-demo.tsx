"use client";

import { Pencil, RotateCcw } from "lucide-react";
import { useState } from "react";

import { StateGlyph, StateMark } from "@/components/state-mark";
import { TitleBlock, TitleBlockRow } from "@/components/title-block";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DemoRevision = { sha: string; message: string };

const demoFiles = [
	"sketches/system-map.excalidraw.json",
	"docs/notes.md",
	"project.json",
];

const initialRevisions: DemoRevision[] = [
	{ sha: "3c8d4e2", message: "Add queue between API and worker" },
	{ sha: "b5e1a04", message: "First system map" },
];

const demoEdits: DemoRevision[] = [
	{ sha: "7f2a1b9", message: "Add cache in front of the database" },
	{ sha: "e41c7d0", message: "Mark the worker as retry-safe" },
];

/** A working miniature of the product: edit, see the draft state, save, see the commit land. */
export function SheetDemo() {
	const [revisions, setRevisions] = useState(initialRevisions);
	const [dirty, setDirty] = useState(false);
	const editCount = revisions.length - initialRevisions.length;
	const nextEdit = demoEdits[editCount];
	const showCache = editCount > 0 || dirty;

	return (
		<div className="rounded-lg border border-rule bg-card shadow-(--float-shadow)">
			<div className="flex items-center justify-between gap-3 border-b border-rule px-3 py-2">
				<span className="datum truncate text-muted-foreground">projects/payments-architecture</span>
				<span className="legend-label shrink-0">Example</span>
			</div>

			<div className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_15rem]">
				<div className="border-b border-rule p-3 sm:border-r sm:border-b-0">
					<svg viewBox="0 0 320 190" role="img" aria-label="A small system diagram: a client calls an API, which uses a database and a worker" className="h-auto w-full">
						<g className="fill-none stroke-foreground" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
							<rect x="12" y="74" width="72" height="42" rx="4" />
							<rect x="124" y="74" width="72" height="42" rx="4" />
							<rect x="236" y="22" width="72" height="42" rx="4" />
							<rect x="236" y="126" width="72" height="42" rx="4" />
							<path d="M84 95h36m-7-5 7 5-7 5" />
							<path d="M196 86c14-6 22-22 36-34m-9-1 9 1-2 9" />
							<path d="M196 104c14 6 22 22 36 34m-2-9 2 9-9 1" />
						</g>
						<g className="fill-foreground text-xs font-semibold" textAnchor="middle">
							<text x="48" y="99">Client</text>
							<text x="160" y="99">API</text>
							<text x="272" y="47">Database</text>
							<text x="272" y="151">Worker</text>
						</g>
						<g className={cn("transition-opacity duration-300", showCache ? "opacity-100" : "opacity-0")}>
							<rect
								x="204"
								y="2"
								width="52"
								height="24"
								rx="4"
								className={cn("fill-card", dirty ? "stroke-contour" : "stroke-foreground")}
								strokeWidth="1.5"
								strokeDasharray={dirty ? "4 3" : undefined}
							/>
							<text x="230" y="18" textAnchor="middle" className={cn("text-xs font-semibold", dirty ? "fill-contour" : "fill-foreground")}>
								Cache
							</text>
						</g>
					</svg>
				</div>

				<div className="flex flex-col gap-3 p-3">
					<TitleBlock>
						<TitleBlockRow label="Branch" mono>main</TitleBlockRow>
						<TitleBlockRow label="Commit" mono>{revisions[0].sha}</TitleBlockRow>
						<TitleBlockRow label="State">
							<StateMark state={dirty ? "draft" : "synced"} />
						</TitleBlockRow>
					</TitleBlock>

					<div className="flex gap-2">
						<Button
							variant="outline"
							size="sm"
							className="flex-1"
							disabled={dirty || !nextEdit}
							onClick={() => setDirty(true)}
						>
							<Pencil />
							Edit
						</Button>
						<Button
							size="sm"
							className="flex-1"
							disabled={!dirty || !nextEdit}
							onClick={() => {
								if (!nextEdit) return;
								setRevisions((current) => [nextEdit, ...current]);
								setDirty(false);
							}}
						>
							Save
						</Button>
					</div>
				</div>
			</div>

			<div className="border-t border-rule px-3 py-2.5">
				<div className="flex items-center justify-between gap-3">
					<span className="legend-label">Files in the repository</span>
					{editCount > 0 || dirty ? (
						<button
							type="button"
							className="inline-flex cursor-pointer items-center gap-1 rounded-sm text-xs text-muted-foreground underline hover:text-foreground"
							onClick={() => {
								setRevisions(initialRevisions);
								setDirty(false);
							}}
						>
							<RotateCcw className="size-3" />
							Reset example
						</button>
					) : null}
				</div>
				<ul className="mt-1.5" aria-live="polite">
					{demoFiles.map((file, index) => {
						const changed = dirty && index === 0;
						return (
							<li key={file} className="flex items-center gap-2.5 py-1">
								<StateGlyph state={changed ? "draft" : "synced"} />
								<span className="datum min-w-0 flex-1 truncate">{file}</span>
								<span className={cn("shrink-0 text-xs", changed ? "font-medium text-contour" : "text-muted-foreground")}>
									{changed ? "Unsaved" : "Synced"}
								</span>
							</li>
						);
					})}
				</ul>
				<p className="mt-1.5 border-t border-rule pt-2 text-[0.8125rem] text-muted-foreground">
					Last commit <span className="datum text-foreground">{revisions[0].sha}</span> {revisions[0].message}
				</p>
			</div>
		</div>
	);
}

/** Hairline contour lines behind the hero, in the rule ink only. */
export function ContourField() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 1200 600"
			preserveAspectRatio="xMidYMid slice"
			className="pointer-events-none absolute inset-0 h-full w-full fill-none stroke-rule"
			strokeWidth="1"
		>
			<path d="M-40 420c160-90 300-20 430-110s210-190 390-170 260 130 470 60" />
			<path d="M-40 470c170-80 310-10 440-100s220-180 390-160 250 120 460 70" />
			<path d="M-40 525c180-70 320 0 450-90s230-170 390-150 240 110 450 80" />
			<path d="M-40 365c150-100 290-30 420-120s200-200 390-180 270 140 480 50" />
			<path d="M620 120c60-50 170-60 230-10s40 130-40 160-190 10-220-50 -10-70 30-100z" />
			<path d="M670 140c40-34 110-40 150-8s28 86-26 106-126 6-146-34-6-44 22-64z" />
			<path d="M716 160c22-18 58-20 80-4s14 46-14 56-66 4-78-18-4-24 12-34z" />
		</svg>
	);
}
