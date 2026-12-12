import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Pencil } from "lucide-react";

import { BrandMark, SheetMark } from "@/components/brand-mark";
import { AuthRedirect, MobileNav } from "@/components/home-client";
import { ContourField, SheetDemo } from "@/components/home/sheet-demo";
import { StateMark } from "@/components/state-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { SKETCHFLOW_APP_URL } from "@/lib/config";
import { BASE_OPEN_GRAPH } from "@/lib/seo";
import { SIGN_IN_PATH } from "@/lib/return-path";

const REPO_URL = "https://github.com/playlikeboy/sketchflow";
const APP_PATH = "/app";

const sectionLinks = [
	{ href: "#how", label: "How it works" },
	{ href: "#files", label: "Your files" },
	{ href: "#who", label: "Who it's for" },
	{ href: "#questions", label: "Questions" },
	{ href: "/help", label: "Help" },
];

const facts = [
	{ value: "0", label: "Sketches on our servers" },
	{ value: "1", label: "Commit per save" },
	{ value: "3", label: "Files per project" },
	{ value: "MIT", label: "Licence, source included" },
];

const steps = [
	{
		title: "Draw on a real canvas",
		body: "Full Excalidraw: shapes, arrows, text, frames, libraries. The notes editor sits beside it, on the same sheet, so the drawing and the explanation stay together.",
		tag: "sketch + notes · kept in this browser",
	},
	{
		title: "Point it at a repository",
		body: "Connect GitHub and pick a repository, or create one. Each project is a folder, so what you draw can be found by someone reading the repo, not only by someone opening this app.",
		tag: "owner/repo · new or existing",
	},
	{
		title: "Save in one commit",
		body: "A save writes the sketch, the notes and the project record together, with a message you choose. One commit per save, nothing rewritten behind you.",
		tag: "commit 3c8d4e2 · one per save",
	},
	{
		title: "Go back whenever",
		body: "Browse the history, restore an older version, and share a read-only page pinned to a commit. Every file still opens in an editor that knows nothing about Sketchflow.",
		tag: "git log · restore · /share",
	},
];

const repoTree = [
	{ name: "projects/", depth: 0, note: "" },
	{ name: "payments-architecture/", depth: 1, note: "" },
	{ name: "system-map.excalidraw.json", depth: 2, note: "canvas" },
	{ name: "notes.md", depth: 2, note: "markdown" },
	{ name: "project.json", depth: 2, note: "record" },
	{ name: "README.md", depth: 1, note: "public page" },
];

const audiences = [
	{
		who: "Engineers",
		what: "System diagrams that live beside the code they describe, instead of in a deck nobody opens.",
	},
	{
		who: "Teachers",
		what: "Hand out a link that opens in the browser: the canvas, the notes, and nothing to install.",
	},
	{
		who: "Students",
		what: "Coursework diagrams and lab notes in one repository that shows how the work changed.",
	},
	{
		who: "Maintainers",
		what: "Architecture notes that arrive with a pull request and can be diffed like any other file.",
	},
];

const comparison = [
	{ label: "Where it lives", board: "Their server", ours: "Your repository" },
	{ label: "Opens without us", board: "No", ours: "Yes, plain files" },
	{ label: "Diffable in review", board: "No", ours: "Every commit" },
	{ label: "Sharing", board: "A live link", ours: "Pinned to a commit" },
	{ label: "If we shut down", board: "Export first", ours: "Nothing to export" },
];

const questions = [
	{
		q: "Do I need a GitHub account?",
		a: "Not to draw. The canvas, the notes and the drafts work in this browser without signing in. A repository is what makes the work durable and shareable, and that is the only thing GitHub is needed for.",
	},
	{
		q: "Does every stroke go to GitHub?",
		a: "No. Drawing updates the copy in this browser as you go. A save writes one snapshot: the sketch, the notes and the project record, in a single commit.",
	},
	{
		q: "What if someone changed the branch first?",
		a: "The save stops and reports the conflict instead of overwriting their commit — pushes are never forced. What you drew is still in this browser.",
	},
	{
		q: "What does Sketchflow keep on its servers?",
		a: "An account record, the GitHub connection, a pointer to your workspace repository and sync events. No sketches, no notes, no file bodies.",
	},
	{
		q: "Can I share a diagram without edit access?",
		a: "Yes, for projects in public repositories: a read-only share page and an embed view, both pinned to a commit, so the link keeps showing the version you sent.",
	},
	{
		q: "What happens if I stop using Sketchflow?",
		a: "Nothing needs exporting. The sketch opens in Excalidraw, the notes are Markdown, and the history is ordinary Git in a repository you already own.",
	},
];

export const metadata: Metadata = {
	alternates: { canonical: "/" },
	openGraph: { ...BASE_OPEN_GRAPH, url: "/" },
};

const structuredData = {
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "Organization",
			"@id": `${SKETCHFLOW_APP_URL}/#organization`,
			name: "Sketchflow",
			url: SKETCHFLOW_APP_URL,
			logo: `${SKETCHFLOW_APP_URL}/logo.png`,
			sameAs: [REPO_URL],
		},
		{
			"@type": "WebSite",
			"@id": `${SKETCHFLOW_APP_URL}/#website`,
			url: SKETCHFLOW_APP_URL,
			name: "Sketchflow",
			description:
				"A canvas with a notes editor beside it, saving every snapshot as a commit to a GitHub repository you own.",
			inLanguage: "en",
			publisher: { "@id": `${SKETCHFLOW_APP_URL}/#organization` },
		},
		{
			"@type": "SoftwareApplication",
			"@id": `${SKETCHFLOW_APP_URL}/#app`,
			name: "Sketchflow",
			url: SKETCHFLOW_APP_URL,
			applicationCategory: "DesignApplication",
			applicationSubCategory: "Diagramming and notes",
			operatingSystem: "Web",
			description:
				"Draw system diagrams in Excalidraw, write the notes beside them, and save the sketch, the notes and the project record to your own repository in one commit.",
			isAccessibleForFree: true,
			offers: {
				"@type": "Offer",
				price: "0",
				priceCurrency: "USD",
			},
			license: "https://opensource.org/license/mit",
			sameAs: [REPO_URL],
		},
		{
			"@type": "FAQPage",
			"@id": `${SKETCHFLOW_APP_URL}/#questions`,
			mainEntity: questions.map((item) => ({
				"@type": "Question",
				name: item.q,
				acceptedAnswer: { "@type": "Answer", text: item.a },
			})),
		},
	],
};

const footerColumns: { title: string; links: { href: string; label: string; external?: boolean }[] }[] = [
	{
		title: "Product",
		links: [
			{ href: APP_PATH, label: "Open Sketchflow" },
			{ href: SIGN_IN_PATH, label: "Sign in" },
			{ href: "/help", label: "Help" },
		],
	},
	{
		title: "Source",
		links: [
			{ href: REPO_URL, label: "Repository", external: true },
			{ href: `${REPO_URL}/blob/main/README.md`, label: "README", external: true },
			{ href: `${REPO_URL}/blob/main/docs/ARCHITECTURE.md`, label: "Architecture", external: true },
			{ href: `${REPO_URL}/blob/main/docs/SELF_HOSTING.md`, label: "Self-hosting", external: true },
		],
	},
	{
		title: "Project",
		links: [
			{ href: `${REPO_URL}/blob/main/CONTRIBUTING.md`, label: "Contributing", external: true },
			{ href: `${REPO_URL}/blob/main/CODE_OF_CONDUCT.md`, label: "Code of conduct", external: true },
			{ href: `${REPO_URL}/issues`, label: "Issues", external: true },
		],
	},
];

export default function Home() {
	return (
		<>
			<AuthRedirect />

			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
			/>

			<a
				href="#main"
				className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:border focus:border-rule focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:font-medium"
			>
				Skip to content
			</a>

			<header className="border-b border-rule bg-background">
				<div className="mx-auto flex h-14 max-w-[72rem] items-center gap-3 px-4 sm:px-6">
					<BrandMark />
					<nav aria-label="Page sections" className="ml-4 hidden md:block">
						<ul className="flex items-center">
							{sectionLinks.map((link) => (
								<li key={link.href}>
									<Link
										href={link.href}
										className="inline-flex h-9 items-center rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
									>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
					<div className="ml-auto flex items-center gap-1.5">
						<ThemeToggle />
						<Link
							href={SIGN_IN_PATH}
							className="hidden h-9 items-center rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:inline-flex"
						>
							Sign in
						</Link>
						<Button size="sm" asChild>
							<Link href={APP_PATH}>
								Open Sketchflow
								<ArrowRight />
							</Link>
						</Button>
						<MobileNav />
					</div>
				</div>
			</header>

			<main id="main">
				{/* Hero: the product is the argument, so the working sheet gets the wider track. */}
				<section className="relative overflow-hidden border-b border-rule bg-lowland">
					<ContourField />
					<div className="relative mx-auto max-w-[72rem] px-4 pt-12 pb-10 sm:px-6 lg:pt-20 lg:pb-14">
						<div className="grid items-start gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
							<div>
								<h1 className="max-w-[16ch] text-[clamp(2.5rem,6.5vw,3.75rem)] leading-[1.02] font-extrabold tracking-[-0.03em]">
									Sketch it. Write it down. Keep the files.
								</h1>
								<p className="mt-5 max-w-[50ch] text-base text-muted-foreground sm:text-[1.0625rem] sm:leading-[1.6]">
									A drawing canvas with a notes editor beside it. Draw before you sign in; connect GitHub when you want each
									save to land as a commit in a repository you own.
								</p>
								<div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
									<Button size="lg" asChild>
										<Link href={APP_PATH}>
											<Pencil />
											Start drawing
										</Link>
									</Button>
									<Button size="lg" variant="outline" asChild>
										<Link href={SIGN_IN_PATH}>
											Sign in with GitHub
											<ArrowRight />
										</Link>
									</Button>
								</div>
								<p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-muted-foreground">
									<span>No account needed to draw.</span>
									<span aria-hidden="true" className="text-rule">
										/
									</span>
									<a
										href={REPO_URL}
										className="rounded-sm underline decoration-rule underline-offset-2 transition-colors duration-150 hover:text-foreground"
									>
										MIT-licensed source
									</a>
								</p>
							</div>

							<figure className="min-w-0">
								<SheetDemo />
								<figcaption className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-muted-foreground">
									<span className="legend-label">Live example</span>
									<span>Press Edit, then Save. That is the whole save path.</span>
								</figcaption>
							</figure>
						</div>
					</div>

					<div className="relative border-t border-rule">
						<ul className="mx-auto grid max-w-[72rem] grid-cols-2 gap-px bg-rule lg:grid-cols-4">
							{facts.map((fact) => (
								<li key={fact.label} className="bg-lowland px-4 py-5 sm:px-6">
									<p className="font-heading text-3xl leading-none font-extrabold tracking-tight">{fact.value}</p>
									<p className="legend-label mt-2">{fact.label}</p>
								</li>
							))}
						</ul>
					</div>
				</section>

				{/* How it works: the heading holds still while the four steps scroll past it. */}
				<section id="how" className="scroll-mt-16 border-b border-rule">
					<div className="mx-auto max-w-[72rem] px-4 py-16 sm:px-6 lg:py-20">
						<div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
							<div className="lg:self-start">
								<h2 className="max-w-[20ch] text-3xl font-bold tracking-[-0.025em] sm:text-4xl">
									Four steps from a blank canvas to a commit
								</h2>
								<p className="mt-4 max-w-[40ch] text-sm text-muted-foreground">
									There is no mode to learn and no import step. The canvas, the notes and the commit are all on one sheet.
								</p>
								<Link
									href="/help"
									className="mt-5 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium underline decoration-rule underline-offset-4 transition-colors duration-150 hover:text-water"
								>
									Read the setup notes
									<ArrowRight className="size-3.5" />
								</Link>
							</div>

							<ol className="border-t border-rule">
								{steps.map((step, index) => (
									<li
										key={step.title}
										className="grid gap-x-6 gap-y-1.5 border-b border-rule py-6 sm:grid-cols-[2.5rem_minmax(0,1fr)]"
									>
										<span className="datum pt-1 text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
										<div className="min-w-0">
											<h3 className="text-lg font-bold tracking-[-0.015em]">{step.title}</h3>
											<p className="mt-1.5 max-w-[58ch] text-sm text-muted-foreground">{step.body}</p>
											<p className="datum mt-2.5 truncate text-muted-foreground">{step.tag}</p>
										</div>
									</li>
								))}
							</ol>
						</div>
					</div>
				</section>

				{/* Files: what a save actually writes, shown as the tree it produces. */}
				<section id="files" className="scroll-mt-16 border-b border-rule bg-lowland">
					<div className="mx-auto grid max-w-[72rem] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
						<div className="lg:order-2">
							<h2 className="max-w-[22ch] text-3xl font-bold tracking-[-0.025em] sm:text-4xl">
								What you make is a file in your repository
							</h2>
							<p className="mt-4 max-w-[54ch] text-sm text-muted-foreground">
								A save writes plain files, not rows in a table: the sketch, the notes in Markdown, and a small record saying
								where the sketch lives and what it is called.
							</p>
							<p className="mt-3 max-w-[54ch] text-sm text-muted-foreground">
								Sketchflow keeps an account record, the GitHub connection, a pointer to that repository and the sync events.
								No sketches, no notes, no file bodies.
							</p>
							<ul className="mt-6 border-t border-rule">
								<li className="flex items-baseline gap-3 border-b border-rule py-2.5 text-sm">
									<span className="datum w-20 shrink-0 text-muted-foreground">canvas</span>
									<span className="min-w-0 flex-1">Excalidraw JSON — opens in Excalidraw itself</span>
								</li>
								<li className="flex items-baseline gap-3 border-b border-rule py-2.5 text-sm">
									<span className="datum w-20 shrink-0 text-muted-foreground">notes</span>
									<span className="min-w-0 flex-1">Markdown — opens in any editor</span>
								</li>
								<li className="flex items-baseline gap-3 border-b border-rule py-2.5 text-sm">
									<span className="datum w-20 shrink-0 text-muted-foreground">history</span>
									<span className="min-w-0 flex-1">Git — diffable, restorable, shareable</span>
								</li>
							</ul>
						</div>

						<div className="min-w-0 lg:order-1">
							<div className="rounded-lg border border-rule bg-card">
								<div className="flex items-center justify-between gap-3 border-b border-rule px-3 py-2">
									<span className="datum truncate text-muted-foreground">acme/payments-docs</span>
									<span className="legend-label shrink-0">Public</span>
								</div>
								<ul>
									{repoTree.map((row) => (
										<li
											key={`${row.depth}-${row.name}`}
											className="flex items-baseline justify-between gap-3 border-b border-rule px-3 py-2 last:border-b-0"
											style={{ paddingInlineStart: `${0.75 + row.depth * 1.25}rem` }}
										>
											<span className={row.depth === 1 && !row.name.includes(".") ? "truncate font-medium" : "datum truncate"}>
												{row.name}
											</span>
											{row.note ? <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">{row.note}</span> : null}
										</li>
									))}
								</ul>
								<div className="flex items-center justify-between gap-3 border-t border-rule px-3 py-2">
									<span className="datum truncate text-muted-foreground">commit 3c8d4e2</span>
									<StateMark state="synced" />
								</div>
							</div>
							<p className="mt-3 text-[0.8125rem] text-muted-foreground">
								The same tree you would see on GitHub, because it is the same tree.
							</p>
						</div>
					</div>
				</section>

				<section id="who" className="scroll-mt-16 border-b border-rule">
					<div className="mx-auto grid max-w-[72rem] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-20">
						<div>
							<h2 className="max-w-[14ch] text-3xl font-bold tracking-[-0.025em] sm:text-4xl">Who it is for</h2>
							<p className="mt-4 max-w-[38ch] text-sm text-muted-foreground">
								Anyone who explains something by drawing it, and then has to keep the explanation alive for a year.
							</p>
						</div>
						<dl className="grid gap-x-10 sm:grid-cols-2">
							{audiences.map((audience) => (
								<div key={audience.who} className="border-t border-rule py-5">
									<dt className="text-base font-bold tracking-[-0.01em]">{audience.who}</dt>
									<dd className="mt-1.5 text-sm text-muted-foreground">{audience.what}</dd>
								</div>
							))}
						</dl>
					</div>
				</section>

				<section id="where" className="scroll-mt-16 border-b border-rule">
					<div className="mx-auto grid max-w-[72rem] gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-20">
						<div>
							<h2 className="max-w-[16ch] text-3xl font-bold tracking-[-0.025em] sm:text-4xl">Where the diagram ends up</h2>
							<p className="mt-4 max-w-[38ch] text-sm text-muted-foreground">
								The canvas is not the difference. What exists the day after you close the tab is.
							</p>
						</div>
						<table className="w-full border-collapse self-start text-sm">
							<caption className="sr-only">
								A diagram in a hosted board app compared with the same diagram in Sketchflow
							</caption>
							<thead>
								<tr className="border-b border-rule">
									<th scope="col" className="py-2 pr-3 text-left font-normal">
										<span className="legend-label">After the tab closes</span>
									</th>
									<th scope="col" className="py-2 pr-3 text-left font-normal">
										<span className="legend-label">Board app</span>
									</th>
									<th scope="col" className="py-2 text-left font-normal">
										<span className="legend-label">Sketchflow</span>
									</th>
								</tr>
							</thead>
							<tbody>
								{comparison.map((row) => (
									<tr key={row.label} className="border-b border-rule align-top last:border-b-0">
										<th scope="row" className="py-3 pr-3 text-left font-medium">
											{row.label}
										</th>
										<td className="py-3 pr-3 text-muted-foreground">{row.board}</td>
										<td className="py-3 text-foreground">{row.ours}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</section>

				<section id="questions" className="scroll-mt-16 border-b border-rule bg-lowland">
					<div className="mx-auto grid max-w-[72rem] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-20">
						<div className="lg:self-start">
							<h2 className="max-w-[18ch] text-3xl font-bold tracking-[-0.025em] sm:text-4xl">
								Questions that come up before the first commit
							</h2>
							<p className="mt-4 max-w-[38ch] text-sm text-muted-foreground">
								Short answers. The longer ones are in the repository, next to the code that does the work.
							</p>
						</div>

						<dl className="border-t border-rule">
							{questions.map((item) => (
								<div key={item.q} className="border-b border-rule py-4">
									<dt className="text-base font-bold tracking-[-0.015em]">{item.q}</dt>
									<dd className="mt-1.5 max-w-[62ch] text-sm text-muted-foreground">{item.a}</dd>
								</div>
							))}
						</dl>
					</div>
				</section>

				<section className="border-b border-rule">
					<div className="mx-auto max-w-[72rem] px-4 py-14 sm:px-6">
						<div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
							<div>
								<h2 className="max-w-[24ch] text-3xl font-bold tracking-[-0.025em] sm:text-4xl">
									Put the next diagram where the work already lives
								</h2>
								<p className="mt-3 max-w-[52ch] text-sm text-muted-foreground">
									Open the canvas now and connect a repository when you are ready. Nothing is lost in between.
								</p>
							</div>
							<div className="flex flex-col gap-2.5 sm:flex-row lg:justify-end">
								<Button size="lg" asChild>
									<Link href={APP_PATH}>
										<Pencil />
										Start drawing
									</Link>
								</Button>
								<Button size="lg" variant="outline" asChild>
									<a href={REPO_URL}>
										Read the source
										<ArrowUpRight />
									</a>
								</Button>
							</div>
						</div>
					</div>
				</section>
			</main>

			<footer className="bg-background">
				<div className="mx-auto max-w-[72rem] px-4 py-12 sm:px-6">
					<div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
						<div>
							<div className="flex items-center gap-2.5">
								<SheetMark />
								<span className="font-heading text-base font-bold tracking-tight">Sketchflow</span>
							</div>
							<p className="mt-3 max-w-[34ch] text-sm text-muted-foreground">
								A canvas with a notes editor beside it, keeping every save as a commit to a repository you own.
							</p>
						</div>
						{footerColumns.map((column) => (
							<div key={column.title}>
								<h2 className="legend-label">{column.title}</h2>
								<ul className="mt-2.5">
									{column.links.map((link) => (
										<li key={link.href}>
											<Link
												href={link.href}
												{... (link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
												className="inline-flex min-h-9 items-center rounded-sm text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
											>
												{link.label}
											</Link>
										</li>
									))}
								</ul>
							</div>
						))}
					</div>
					<div className="mt-10 flex flex-col gap-2 border-t border-rule pt-4 sm:flex-row sm:items-center sm:justify-between">
						<p className="datum text-muted-foreground">MIT licence · built on Excalidraw, BlockNote and Next.js</p>
						<p className="datum text-muted-foreground">GitHub-native visual workspace</p>
					</div>
				</div>
			</footer>
		</>
	);
}
