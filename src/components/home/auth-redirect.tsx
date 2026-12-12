"use client";

import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

import { useAuthMe } from "@/lib/swr-hooks";

/**
 * Signed-in visitors belong in the workspace. The page itself is rendered by the server so a
 * first-time visitor sees the sheet immediately; this only takes over once the session resolves.
 */
export function AuthRedirect() {
	const router = useRouter();
	const { data: auth } = useAuthMe();
	const authenticated = auth?.authenticated === true;

	useEffect(() => {
		if (authenticated) {
			router.replace("/app");
		}
	}, [authenticated, router]);

	if (!authenticated) {
		return null;
	}

	return (
		<div className="fixed inset-0 z-50 grid place-items-center bg-background">
			<div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
				<Loader2 className="size-4 animate-spin" />
				Opening your workspace
			</div>
		</div>
	);
}
