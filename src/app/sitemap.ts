import type { MetadataRoute } from "next";

import { SKETCHFLOW_APP_URL } from "@/lib/config";

// Only the public pages. /app is the signed-out-usable workspace shell and carries noindex, and
// /try redirects to it, so neither belongs in the sitemap. A lastModified of "now" on every
// request tells crawlers the whole site changed on every crawl, which is worse than saying nothing.
export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{
			url: SKETCHFLOW_APP_URL,
			changeFrequency: "weekly",
			priority: 1,
		},
		{
			url: `${SKETCHFLOW_APP_URL}/help`,
			changeFrequency: "monthly",
			priority: 0.5,
		},
	];
}
