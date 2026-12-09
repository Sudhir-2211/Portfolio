export const blogStatuses = ["draft", "scheduled", "published", "archived"] as const;
export type BlogStatus = typeof blogStatuses[number];

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  featured_image: string;
  image_alt: string;
  category: string;
  tags: string[];
  author: string;
  seo_title: string;
  meta_description: string;
  canonical_url: string;
  project_slugs: string[];
  publication_at: string | null;
  updated_at: string;
  featured: boolean;
};

export type BlogCard = Pick<BlogPost, "id" | "slug" | "title" | "excerpt" | "featured_image" | "image_alt" | "category" | "publication_at"> & {reading_minutes: number};
export type BlogAdminSummary = Pick<BlogPost, "id" | "slug" | "title" | "category" | "tags" | "publication_at" | "updated_at"> & {
  status: BlogStatus;
  scheduled_at: string | null;
  campaign_day: number | null;
};
export type BlogAdminPost = BlogPost & BlogAdminSummary & {
  primary_keyword: string;
  secondary_keywords: string[];
  published_at: string | null;
};

export const blogSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const blogId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const blogImagePath = /^\/images\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.(?:webp|jpg|jpeg|png|avif)$/;
export const defaultBlogImage = "/images/portfolio-social.jpg";
export const defaultBlogImageAlt = "SK.dev portfolio with the Design, Develop, Deliver headline";

const indiaDate = new Intl.DateTimeFormat("en-IN", {dateStyle: "long", timeZone: "Asia/Kolkata"});
const indiaDateTime = new Intl.DateTimeFormat("en-IN", {dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata"});

export function blogDate(iso: string, includeTime = false) {
  return includeTime ? `${indiaDateTime.format(new Date(iso))} IST` : indiaDate.format(new Date(iso));
}

export function istInput(iso: string | null) {
  return iso ? new Date(Date.parse(iso) + 330 * 60_000).toISOString().slice(0, 16) : "";
}

export function effectiveBlogStatus(post: BlogAdminSummary, now: number): BlogStatus {
  return post.publication_at && Date.parse(post.publication_at) <= now ? "published" : post.status;
}
