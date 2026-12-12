import type { Metadata } from "next";

// Every /app route, and the tabs under it, is an app shell behind a canvas: nothing there is
// worth a search result, and an indexed empty shell only competes with the landing page.
export const metadata: Metadata = {
	robots: { index: false, follow: false },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
	return children;
}
