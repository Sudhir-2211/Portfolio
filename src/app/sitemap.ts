import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";
import { projects } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  return siteUrl ? ["/", "/projects", "/contact", ...projects.map(({slug}) => `/projects/${slug}`)].map(path => ({ url: new URL(path, siteUrl).href })) : [];
}

