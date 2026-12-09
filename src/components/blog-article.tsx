import Image from "next/image";
import Link from "next/link";
import {ArrowUpRight, ChevronRight} from "lucide-react";
import {site, projectWhatsAppUrl} from "@/config/site";
import {projects} from "@/data/projects";
import {inlineBlogSegments, linkedArticleSlug, type BlogBlock} from "@/lib/blog-content";
import {blogDate, type BlogCard, type BlogPost} from "@/lib/blog-shared";
import {Kinetic} from "./reveal";
import {ShareArticle} from "./share-article";

export function BlogThumbnail({post, priority = false}: {post: Pick<BlogCard, "featured_image" | "image_alt">; priority?: boolean}) {
  return <div className="blog-thumbnail"><Image src={post.featured_image} alt={post.image_alt} fill
    sizes={priority ? "(max-width: 760px) 90vw, 680px" : "(max-width: 600px) 90vw, (max-width: 900px) 44vw, 29vw"} preload={priority}/></div>;
}

export function ArticleCard({post, featured = false}: {post: BlogCard; featured?: boolean}) {
  const Heading = featured ? "h2" : "h3";
  return <article className={featured ? "blog-card blog-feature" : "blog-card"}>
    <BlogThumbnail post={post} priority={featured}/>
    <div className="blog-card-copy">
      <p className="blog-meta"><span>{post.category}</span>{featured && <span>Featured</span>}</p>
      <Heading><Link href={`/blog/${post.slug}`} prefetch={false}>{post.title} <ArrowUpRight size={18} aria-hidden="true"/></Link></Heading>
      <p>{post.excerpt}</p>
      <p className="blog-meta">{post.publication_at && <time dateTime={post.publication_at}>{blogDate(post.publication_at)}</time>}<span>{post.reading_minutes} min read</span></p>
    </div>
  </article>;
}

function EditorialText({text, eligibleSlugs}: {text: string; eligibleSlugs: Set<string>}) {
  return inlineBlogSegments(text).map(({text, href, bold}, index) => {
    if (bold) return <strong key={index}>{text}</strong>;
    const article = href && linkedArticleSlug(href);
    if (!href || (article && !eligibleSlugs.has(article))) return text;
    if (href.startsWith("/")) return <Link key={index} href={href} prefetch={false}>{text}</Link>;
    return <a key={index} href={href}>{text}</a>;
  });
}

export function BlogArticle({post, blocks, readingMinutes, related = [], eligibleSlugs = new Set(), preview = false}: {
  post: BlogPost; blocks: BlogBlock[]; readingMinutes: number; related?: BlogCard[]; eligibleSlugs?: Set<string>; preview?: boolean;
}) {
  const headings = blocks.filter((block): block is Extract<BlogBlock, {kind: "heading"}> => block.kind === "heading" && block.level === 2);
  const references = post.project_slugs.flatMap(slug => projects.filter(project => project.slug === slug));
  const authorBio = post.author === site.name ? `${site.role} and engineering student at ${site.university}.` : undefined;
  const modifiedAt = post.publication_at && Date.parse(post.updated_at) < Date.parse(post.publication_at) ? post.publication_at : post.updated_at;
  return <article className="blog-page blog-article wrap" data-blog-article={preview ? undefined : post.slug}>
    {preview && <p className="blog-preview"><Link href="/admin/blog">← Blog management</Link><span>Private article preview</span></p>}
    <nav aria-label="Breadcrumb" className="blog-breadcrumb"><Link href="/">Home</Link><ChevronRight size={14} aria-hidden="true"/><Link href="/blog" prefetch={false}>Blog</Link><ChevronRight size={14} aria-hidden="true"/><span aria-current="page">{post.title}</span></nav>
    <header className="blog-article-head">
      <p className="blog-meta"><span>{post.category}</span><span>{readingMinutes} min read</span></p>
      <h1>{post.title}</h1>
      <p className="blog-dek">{post.excerpt}</p>
      <div className="blog-byline"><div><Link href="/#about">{post.author}</Link>{authorBio && <p>{authorBio}</p>}</div>
        <div>{post.publication_at && !preview && <p>Published <time dateTime={post.publication_at}>{blogDate(post.publication_at)}</time></p>}
          <p>Updated <time dateTime={modifiedAt}>{blogDate(modifiedAt)}</time></p></div>
        {!preview && <ShareArticle title={post.title} path={`/blog/${post.slug}`}/>}
      </div>
    </header>
    <BlogThumbnail post={post} priority/>
    <div className="blog-article-layout">
      {headings.length >= 3 && <nav className="blog-toc" aria-label="Table of contents"><strong>In this article</strong>
        <ol>{headings.map(heading => <li key={heading.id}><a href={`#${heading.id}`}>{heading.text}</a></li>)}</ol></nav>}
      <div className="blog-prose">
        {blocks.map((block, index) => {
          if (block.kind === "heading") {
            const Heading = block.level === 2 ? "h2" : "h3";
            return <Heading key={block.id} id={block.id}>{block.text}</Heading>;
          }
          if (block.kind === "list") {
            const List = block.ordered ? "ol" : "ul";
            return <List key={index}>{block.items.map((item, itemIndex) => <li key={itemIndex}><EditorialText text={item} eligibleSlugs={eligibleSlugs}/></li>)}</List>;
          }
          return <p key={index}><EditorialText text={block.text} eligibleSlugs={eligibleSlugs}/></p>;
        })}
        {references.length > 0 && <aside className="blog-projects"><h2>From the portfolio</h2><ul>{references.map(project => <li key={project.slug}><Link href={`/projects/${project.slug}`}>{project.title}</Link> <span>· {project.kind === "demo" ? "Demonstration website" : "Completed client project"}</span></li>)}</ul></aside>}
        <aside className="blog-enquiry"><h2>Discuss your website</h2><div className="blog-actions">
          <Link className="button primary" href="/contact" data-analytics-event="contact_cta_click">Contact Sudhir <ArrowUpRight size={16} aria-hidden="true"/></Link>
          <a className="button secondary" href={projectWhatsAppUrl} target="_blank" rel="noopener noreferrer" data-analytics-event="whatsapp_cta_click">WhatsApp <ArrowUpRight size={16} aria-hidden="true"/></a>
        </div></aside>
        {post.tags.length > 0 && <ul className="blog-tags" aria-label="Topics">{post.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>}
      </div>
    </div>
    {related.length > 0 && <section className="blog-related" aria-labelledby="blog-related-title"><h2 id="blog-related-title"><Kinetic>Related articles</Kinetic></h2><div className="blog-grid">{related.map(item => <ArticleCard key={item.id} post={item}/>)}</div></section>}
  </article>;
}
