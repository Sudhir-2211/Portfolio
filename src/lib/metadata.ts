import type { Metadata } from "next";
import { site, siteUrl } from "@/config/site";

const portfolioImage = {
  url: "/images/portfolio-social.jpg",
  width: 1200,
  height: 630,
  alt: "SK.dev portfolio with Sudhir Kumar J and the Design, Develop, Deliver headline",
};

export function pageMetadata(title: string, description: string, path: string, image?: {src: string; width?: number; height?: number; alt: string}): Metadata {
  const url = siteUrl ? new URL(path, siteUrl) : undefined;
  const previewImage = image ? { url: image.src, width: image.width, height: image.height, alt: image.alt } : portfolioImage;
  return {
    title, description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { title, description, url, siteName: site.brand, type: "website", images: url ? [previewImage] : undefined },
    twitter: url ? { card: "summary_large_image", title, description, images: [previewImage] } : undefined,
  };
}

