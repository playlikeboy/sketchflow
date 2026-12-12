import { permanentRedirect } from "next/navigation";

// /try used to be a separate scratch editor. Sketchflow now works without signing in, so the
// page opens the app itself; a leftover scratch sketch becomes a project on "This device".
// Permanent, so search engines move the old URL's signals to /app instead of keeping both.
export default function TryPage() {
	permanentRedirect("/app");
}
