import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";
import { projects } from "@/data/projects";
import {publicBlogSitemap} from "@/lib/blog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteUrl) return [];
  const posts = await publicBlogSitemap();
  return [
    ...["/", "/projects", "/contact", "/blog", ...projects.map(({slug}) => `/projects/${slug}`)].map(path => ({url: new URL(path, siteUrl).href})),
    ...posts.map(post => ({url: new URL(`/blog/${post.slug}`, siteUrl).href,
      lastModified: new Date(Math.max(Date.parse(post.publication_at), Date.parse(post.updated_at)))})),
  ];
}

