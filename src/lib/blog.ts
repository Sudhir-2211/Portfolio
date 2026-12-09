import "server-only";

import {cache} from "react";
import {blogSlug, type BlogCard, type BlogPost} from "./blog-shared";
import {publicReader} from "./supabase-server";

const view = "public_blog_posts";
const cardFields = "id,slug,title,excerpt,featured_image,image_alt,category,publication_at,reading_minutes";
const articleFields = `${cardFields},content,tags,author,seo_title,meta_description,canonical_url,project_slugs,updated_at,featured`;
export const blogPageSize = 9;

export function normaliseBlogQuery(value: string) {
  return value.trim().replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}

export async function blogFeed({page, q, category}: {page: number; q: string; category: string}) {
  const client = publicReader();
  if (!client) return {posts: [], featured: null, categories: [], total: 0};
  const posts = client.from(view).select(cardFields, {count: "exact"});
  const showFeatured = page === 1 && !q && !category;
  if (q) posts.textSearch("search_document", q, {config: "simple", type: "plain"});
  if (category) posts.eq("category", category);
  const start = (page - 1) * blogPageSize;
  const [results, categories, featured] = await Promise.all([
    posts.order("publication_at", {ascending: false}).order("slug").range(start, start + blogPageSize - 1),
    client.rpc("blog_public_categories"),
    showFeatured ? client.from(view).select(cardFields).eq("featured", true)
      .order("publication_at", {ascending: false}).order("slug").limit(1).maybeSingle() : null,
  ]);
  if (results.error || categories.error || featured?.error) throw new Error("The public blog could not be loaded.");
  const featuredPost = (featured?.data ?? (showFeatured ? results.data?.[0] : undefined) ?? null) as BlogCard | null;
  return {
    posts: (results.data ?? []) as BlogCard[],
    featured: featuredPost,
    categories: (categories.data as {category: string}[]).map(item => item.category),
    total: results.count ?? 0,
  };
}

export const publicBlogPost = cache(async (slug: string): Promise<(BlogPost & {reading_minutes: number}) | null> => {
  const client = publicReader();
  if (!client || !blogSlug.test(slug) || slug.length > 100) return null;
  const {data, error} = await client.from(view).select(articleFields).eq("slug", slug).maybeSingle();
  if (error) throw new Error("The article could not be loaded.");
  return data as (BlogPost & {reading_minutes: number}) | null;
});

export async function publicEditorialLinks(post: BlogPost, linkedSlugs: string[]) {
  const client = publicReader();
  if (!client) return {related: [], eligibleSlugs: new Set<string>()};
  const [linked, nearby] = await Promise.all([
    linkedSlugs.length ? client.from(view).select(cardFields).in("slug", linkedSlugs).neq("id", post.id) : null,
    client.from(view).select(cardFields).eq("category", post.category).neq("id", post.id)
      .order("publication_at", {ascending: false}).order("slug").limit(3),
  ]);
  if (linked?.error || nearby.error) throw new Error("Related articles could not be loaded.");
  const contextual = (linked?.data ?? []) as BlogCard[];
  const related = [...new Map([...contextual, ...(nearby.data ?? []) as BlogCard[]].map(item => [item.slug, item])).values()].slice(0, 3);
  return {related, eligibleSlugs: new Set(contextual.map(item => item.slug))};
}

export async function publicBlogSitemap() {
  const client = publicReader();
  const entries: {slug: string; publication_at: string; updated_at: string}[] = [];
  if (!client) return entries;
  const batch = 500;
  let lastSlug: string | undefined;
  for (;;) {
    const request = client.from(view).select("slug,publication_at,updated_at").order("slug").limit(batch);
    if (lastSlug) request.gt("slug", lastSlug);
    const {data, error} = await request;
    if (error) throw new Error("Published sitemap entries could not be loaded.");
    entries.push(...data);
    if (data.length < batch) return entries;
    lastSlug = data.at(-1)?.slug;
  }
}
