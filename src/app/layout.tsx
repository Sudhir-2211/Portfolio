import type { Metadata } from "next";
import type { ReactNode } from "react";
import { site, siteUrl } from "@/config/site";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "./globals.css";
import "./(portfolio)/studio.css";

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: { default: `${site.brand} — ${site.name}, ${site.role}`, template: `%s | ${site.brand}` },
  description: site.summary,
  robots: siteUrl ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body>{children}</body></html>;
}

