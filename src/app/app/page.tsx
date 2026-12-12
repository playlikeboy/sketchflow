import type { Metadata } from "next";
import { Suspense } from "react";

import { ProjectsHomeClient } from "@/components/projects-home-client";

// The noindex for this shell and its tabs lives in src/app/app/layout.tsx.
export const metadata: Metadata = {
	title: "Projects",
	description: "Your Sketchflow projects, drafts and connected GitHub repositories.",
};

export default function AppPage() {
	return (
		<Suspense fallback={<div className="min-h-screen bg-background" />}>
			<ProjectsHomeClient />
		</Suspense>
	);
}
