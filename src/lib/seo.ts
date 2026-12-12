export const OG_IMAGE = {
	url: "/og-image.png",
	width: 1200,
	height: 630,
	alt: "Sketchflow GitHub-native visual workspace",
};

// A page that sets openGraph replaces the layout's object whole, images and type included, so
// every page-level openGraph block spreads this first.
export const BASE_OPEN_GRAPH = {
	type: "website" as const,
	siteName: "Sketchflow",
	locale: "en_US",
	images: [OG_IMAGE],
};

// twitter does not follow openGraph, so a page whose title differs from the site's must set it
// too or the card shows the home page copy.
export function baseTwitter(title: string, description: string) {
	return {
		card: "summary_large_image" as const,
		title,
		description,
		images: [OG_IMAGE.url],
	};
}
