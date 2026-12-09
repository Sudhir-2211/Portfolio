import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {ArrowLeft, ArrowRight, Search} from "lucide-react";
import {ArticleCard} from "@/components/blog-article";
import {Kinetic} from "@/components/reveal";
import {blogFeed, blogPageSize, normaliseBlogQuery} from "@/lib/blog";
import {pageMetadata} from "@/lib/metadata";
import "./blog.css";

export const dynamic = "force-dynamic";

const title = "Web Development Blog for Chennai Businesses";
const description = "Guides by Sudhir Kumar J on hiring a developer, planning a business website, and improving local search visibility in Chennai.";

type Props = {searchParams: Promise<Record<string, string | string[] | undefined>>};

function filters(params: Awaited<Props["searchParams"]>) {
  const q = normaliseBlogQuery(typeof params.q === "string" ? params.q : "");
  const category = typeof params.category === "string" ? params.category.trim().slice(0, 60) : "";
  const page = typeof params.page === "string" && /^[1-9]\d{0,4}$/.test(params.page) ? Number(params.page) : 1;
  return {q, category, page};
}

function blogUrl({page, q, category}: ReturnType<typeof filters>) {
  const query = new URLSearchParams();
  if (page > 1) query.set("page", String(page));
  if (q) query.set("q", q);
  if (category) query.set("category", category);
  return query.size ? `/blog?${query}` : "/blog";
}

export async function generateMetadata({searchParams}: Props): Promise<Metadata> {
  const {q, category, page} = filters(await searchParams);
  const metadata = pageMetadata(page > 1 ? `${title} – Page ${page}` : title, description, blogUrl({page, q: "", category: ""}));
  return q || category ? {...metadata, robots: {index: false, follow: true}} : metadata;
}

export default async function BlogPage({searchParams}: Props) {
  const selected = filters(await searchParams);
  const {q, category, page} = selected;
  const feed = await blogFeed(selected);
  const lastPage = Math.max(1, Math.ceil(feed.total / blogPageSize));
  if (page > lastPage) notFound();
  const posts = feed.posts.filter(post => post.id !== feed.featured?.id);

  return <div className="blog-page blog-index wrap">
    <header className="blog-index-head"><h1><Kinetic>Blog.</Kinetic></h1><p>{description}</p></header>
    {feed.featured && <section className="blog-feature-section" aria-label="Featured article"><ArticleCard post={feed.featured} featured/></section>}
    <section aria-labelledby="blog-list-title">
      <div className="blog-list-head"><h2 id="blog-list-title">{q || category ? "Search results" : "Latest articles"}</h2>
        <form action="/blog" className="blog-filters" role="search" aria-label="Search the blog">
          <label htmlFor="article-query">Search articles<input id="article-query" type="search" name="q" defaultValue={q} maxLength={100} placeholder="Search by topic"/></label>
          <label htmlFor="article-category">Category<select id="article-category" name="category" defaultValue={category}><option value="">All categories</option>
            {category && !feed.categories.includes(category) && <option value={category}>{category}</option>}
            {feed.categories.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
          <button type="submit" className="button secondary"><Search size={16} aria-hidden="true"/> Search</button>
        </form>
      </div>
      {posts.length > 0 ? <div className="blog-grid">{posts.map(post => <ArticleCard key={post.id} post={post}/>)}</div>
        : <p className="blog-empty">{feed.featured ? "More guides will appear here as they’re published." : q || category ? "No published articles match these filters." : "The first guide is coming soon."} {(q || category) && <Link href="/blog">Clear filters</Link>}</p>}
      {lastPage > 1 && <nav className="blog-pagination" aria-label="Blog pagination">
        {page > 1 && <Link href={blogUrl({...selected, page: page - 1})} prefetch={false}><ArrowLeft size={16} aria-hidden="true"/> Previous</Link>}
        <span>Page {page} of {lastPage}</span>
        {page < lastPage && <Link href={blogUrl({...selected, page: page + 1})} prefetch={false}>Next <ArrowRight size={16} aria-hidden="true"/></Link>}
      </nav>}
    </section>
  </div>;
}
