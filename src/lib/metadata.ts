import type { Metadata } from "next";
import { siteUrl } from "@/config/site";

export function pageMetadata(title: string, description: string, path: string, image?: string): Metadata {
  const url = siteUrl ? new URL(path, siteUrl) : undefined;
  return {
    title, description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { title, description, url, images: siteUrl && image ? [{url: image}] : undefined },
  };
}

