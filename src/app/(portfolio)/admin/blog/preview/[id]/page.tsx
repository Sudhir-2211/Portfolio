import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {BlogArticle} from "@/components/blog-article";
import {requireAdmin} from "@/lib/admin";
import {blogId, type BlogPost} from "@/lib/blog-shared";
import {editorialSlugs, estimateBlogReadingTime, parseBlogContent} from "@/lib/blog-content";
import "../../../../blog/blog.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {title: "Private article preview", robots: {index: false, follow: false, nocache: true}};

export default async function DraftPreview({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  if (!blogId.test(id)) notFound();
  const access = await requireAdmin();
  if (access.response) notFound();
  const {data, error} = await access.client.from("blog_posts").select("id,slug,title,excerpt,content,featured_image,image_alt,category,tags,author,seo_title,meta_description,canonical_url,project_slugs,publication_at,updated_at,featured").eq("id", id).maybeSingle();
  if (error) throw new Error("The article preview could not be loaded.");
  if (!data) notFound();
  const post = data as BlogPost;
  const blocks = parseBlogContent(post.content);
  return <BlogArticle post={post} blocks={blocks} readingMinutes={estimateBlogReadingTime(post.content)} eligibleSlugs={new Set(editorialSlugs(blocks))} preview/>;
}
