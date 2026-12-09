import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {BlogArticle} from "@/components/blog-article";
import {site, siteUrl} from "@/config/site";
import {publicBlogPost, publicEditorialLinks} from "@/lib/blog";
import {editorialSlugs, parseBlogContent} from "@/lib/blog-content";
import {pageMetadata} from "@/lib/metadata";
import "../blog.css";

export const dynamic = "force-dynamic";
type Props = {params: Promise<{slug: string}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const post = await publicBlogPost((await params).slug);
  if (!post?.publication_at) return {title: "Article unavailable", robots: {index: false, follow: false}};
  const path = `/blog/${post.slug}`;
  const metadata = pageMetadata(post.seo_title, post.meta_description, path, {src: post.featured_image, alt: post.image_alt});
  return {
    ...metadata,
    alternates: siteUrl ? {canonical: post.canonical_url} : undefined,
    openGraph: {...metadata.openGraph, url: siteUrl ? post.canonical_url : undefined, type: "article",
      publishedTime: post.publication_at, modifiedTime: modified(post), authors: siteUrl ? [siteUrl + "/#about"] : undefined, tags: post.tags},
  };
}

function modified(post: {updated_at: string; publication_at: string | null}) {
  return post.publication_at && Date.parse(post.updated_at) < Date.parse(post.publication_at) ? post.publication_at : post.updated_at;
}

export default async function ArticlePage({params}: Props) {
  const post = await publicBlogPost((await params).slug);
  if (!post?.publication_at) notFound();
  const blocks = parseBlogContent(post.content);
  const {related, eligibleSlugs} = await publicEditorialLinks(post, editorialSlugs(blocks));
  const author = {"@type": "Person", name: post.author, ...(post.author === site.name && siteUrl && {
    "@id": `${siteUrl}/#sudhir-kumar-j`, url: `${siteUrl}/#about`, jobTitle: site.role,
    affiliation: {"@type": "CollegeOrUniversity", name: site.university},
  })};
  const structuredData = siteUrl && {
    "@context": "https://schema.org",
    "@graph": [
      {"@type": "BlogPosting", "@id": `${post.canonical_url}#article`, headline: post.title, description: post.meta_description,
        image: new URL(post.featured_image, siteUrl).href, mainEntityOfPage: post.canonical_url, url: post.canonical_url,
        inLanguage: "en-IN", datePublished: post.publication_at, dateModified: modified(post), author,
        articleSection: post.category, keywords: post.tags},
      {"@type": "BreadcrumbList", itemListElement: [
        {"@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/`},
        {"@type": "ListItem", position: 2, name: "Blog", item: `${siteUrl}/blog`},
        {"@type": "ListItem", position: 3, name: post.title, item: post.canonical_url},
      ]},
    ],
  };
  return <>
    {structuredData && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(structuredData).replace(/</g, "\\u003c")}}/>}
    <BlogArticle post={post} blocks={blocks} readingMinutes={post.reading_minutes} related={related} eligibleSlugs={eligibleSlugs}/>
  </>;
}
