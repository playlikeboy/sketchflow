"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

const links = [
	{ href: "#how", label: "How it works" },
	{ href: "#files", label: "Your files" },
	{ href: "#who", label: "Who it's for" },
	{ href: "#questions", label: "Questions" },
	{ href: "/help", label: "Help" },
];

/** Section links below `md`, where the header has no room for the row. */
export function MobileNav() {
	const [open, setOpen] = useState(false);
	const panelId = useId();
	const wrapper = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!open) return;
		function onKey(event: KeyboardEvent) {
			if (event.key === "Escape") setOpen(false);
		}
		function onPointer(event: MouseEvent) {
			if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
		}
		document.addEventListener("keydown", onKey);
		document.addEventListener("mousedown", onPointer);
		return () => {
			document.removeEventListener("keydown", onKey);
			document.removeEventListener("mousedown", onPointer);
		};
	}, [open]);

	const label = open ? "Close menu" : "Open menu";

	return (
		<div className="relative md:hidden" ref={wrapper}>
			<Button
				variant="ghost"
				size="icon-lg"
				onClick={() => setOpen((current) => !current)}
				aria-label={label}
				aria-expanded={open}
				aria-controls={panelId}
				title={label}
			>
				{open ? <X /> : <Menu />}
			</Button>
			{open ? (
				<div
					id={panelId}
					className="absolute right-0 top-[calc(100%+0.5rem)] z-40 w-56 overflow-hidden rounded-lg border border-rule bg-card shadow-(--float-shadow)"
				>
					<nav aria-label="Page sections">
						<ul>
							{links.map((link) => (
								<li key={link.href} className="border-b border-rule last:border-b-0">
									<Link
										href={link.href}
										className="flex min-h-11 items-center px-3 text-sm font-medium hover:bg-accent"
										onClick={() => setOpen(false)}
									>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
				</div>
			) : null}
		</div>
	);
}
