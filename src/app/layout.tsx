import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { PwaRegister } from "@/components/pwa-register";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SKETCHFLOW_APP_URL } from "@/lib/config";
import { BASE_OPEN_GRAPH, baseTwitter } from "@/lib/seo";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource-variable/atkinson-hyperlegible-mono/wght.css";
import "./globals.css";
import "@excalidraw/excalidraw/index.css";

export const metadata: Metadata = {
  metadataBase: new URL(SKETCHFLOW_APP_URL),
  applicationName: "Sketchflow",
  title: {
    default: "Sketchflow - GitHub-native visual workspace",
    template: "%s - Sketchflow",
  },
  description:
    "Sketchflow is a canvas with a notes editor beside it. Every save is a Git commit to a GitHub repository you own.",
  keywords: [
    "Sketchflow",
    "GitHub whiteboard",
    "Excalidraw workspace",
    "diagramming tool",
    "architecture diagrams",
    "developer docs",
    "visual collaboration",
    "GitHub-native SaaS",
  ],
  authors: [{ name: "Sketchflow" }],
  creator: "Sketchflow",
  publisher: "Sketchflow",
  // Canonical and og:url belong to each page: set in the layout they would claim every route,
  // share pages included, is the home page.
  openGraph: {
    ...BASE_OPEN_GRAPH,
    title: "Sketchflow - GitHub-native visual workspace",
    description:
      "A canvas and a notes editor that save to a GitHub repository you own, as plain files.",
  },
  twitter: baseTwitter(
    "Sketchflow - GitHub-native visual workspace",
    "Sketchflow is a canvas with a notes editor beside it. Every save is a Git commit to a GitHub repository you own.",
  ),
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "Sketchflow",
    statusBarStyle: "default",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider delayDuration={0}>{children}</TooltipProvider>
          <PwaRegister />
        </ThemeProvider>
      </body>
    </html>
  );
}
