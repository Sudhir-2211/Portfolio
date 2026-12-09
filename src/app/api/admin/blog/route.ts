import {site} from "@/config/site";
import {projects} from "@/data/projects";
import {requireAdmin} from "@/lib/admin";
import {blogId, blogImagePath, blogSlug, blogStatuses} from "@/lib/blog-shared";
import {privateJson, readJson, sameOrigin} from "@/lib/http";

export const dynamic = "force-dynamic";
const fields = "id,slug,title,category,tags,status,scheduled_at,publication_at,updated_at,campaign_day";
const limits = {title: 160, slug: 100, excerpt: 360, content: 45000, featured_image: 250, image_alt: 220,
  category: 60, primary_keyword: 140, seo_title: 100, meta_description: 200} as const;

function validatePost(body: Record<string, unknown>) {
  const value = Object.fromEntries(Object.entries(limits).map(([key, limit]) => {
    const input = body[key];
    return [key, typeof input === "string" && input.trim().length <= limit ? input.trim() : ""];
  }));
  const invalid = Object.keys(limits).find(key => !value[key]);
  if (invalid) return {message: `Complete ${invalid.replaceAll("_", " ")} within its character limit.`};
  if (!blogSlug.test(value.slug)) return {message: "Use lowercase letters, numbers and hyphens for the slug."};
  if (!blogImagePath.test(value.featured_image)) return {message: "Use a local image path under /images/."};
  const status = blogStatuses.find(option => option === body.status);
  if (!status) return {message: "Choose a publication status."};
  const tags = stringList(body.tags, 20, 60);
  const keywords = stringList(body.secondary_keywords, 20, 140);
  const references = stringList(body.project_slugs, 8, 100);
  if (!tags || !keywords || !references || references.some(slug => !projects.some(project => project.slug === slug))) {
    return {message: "Check the tags, keyword list and portfolio references."};
  }
  const scheduledAt = body.scheduled_at === "" || body.scheduled_at == null ? null : istInstant(body.scheduled_at);
  if (scheduledAt === undefined || (status === "scheduled" && !scheduledAt)) return {message: "Enter a valid publication date and time in IST."};
  return {post: {...value, status, scheduled_at: scheduledAt, tags, secondary_keywords: keywords,
    project_slugs: references, author: site.name, featured: body.featured === true}};
}

function stringList(value: unknown, maxItems: number, maxLength: number) {
  if (!Array.isArray(value) || value.length > maxItems || value.some(item => typeof item !== "string" || !item.trim() || item.trim().length > maxLength)) return;
  return [...new Set<string>(value.map(item => item.trim()))];
}

function istInstant(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return;
  const wallClock = new Date(`${value}:00Z`);
  if (!Number.isFinite(+wallClock) || wallClock.toISOString().slice(0, 16) !== value) return;
  return new Date(+wallClock - 330 * 60_000).toISOString();
}

function writeError(code: string | undefined) {
  if (code === "23505") return privateJson({message: "That slug is already in use."}, 409);
  if (code === "23514" || code === "22007") return privateJson({message: "Some article fields failed validation."}, 422);
  return privateJson({message: "The article could not be saved. Try again."}, 503);
}

export async function GET(request: Request) {
  const access = await requireAdmin(request);
  if (access.response) return access.response;
  const id = new URL(request.url).searchParams.get("id");
  if (id !== null) {
    if (!blogId.test(id)) return privateJson({message: "Article not found."}, 404);
    const {data, error} = await access.client.from("blog_posts").select(`${fields},excerpt,content,featured_image,image_alt,author,canonical_url,primary_keyword,secondary_keywords,seo_title,meta_description,project_slugs,published_at,featured`).eq("id", id).maybeSingle();
    if (error) return privateJson({message: "Could not load this article."}, 503);
    return data ? privateJson(data) : privateJson({message: "Article not found."}, 404);
  }
  const posts = [];
  let cursor: string | undefined;
  for (;;) {
    const query = access.client.from("blog_posts").select(fields).order("id").limit(500);
    if (cursor) query.gt("id", cursor);
    const {data, error} = await query;
    if (error) return privateJson({message: "Could not load the blog workspace."}, 503);
    posts.push(...data);
    if (data.length < 500) break;
    cursor = data.at(-1)?.id;
  }
  return privateJson({posts, now: Date.now()});
}

async function mutate(request: Request) {
  if (!sameOrigin(request)) return privateJson({message: "Open the blog workspace to change articles."}, 403);
  const access = await requireAdmin(request);
  if (access.response) return access.response;
  const result = await readJson(request, 240_000);
  if (!result.ok) return privateJson({message: result.message}, result.status);
  const body = result.value && typeof result.value === "object" ? result.value as Record<string, unknown> : {};
  const now = new Date().toISOString();

  if (request.method === "PATCH" && body.action === "pause-upcoming") {
    const {data, error} = await access.client.from("blog_posts").update({status: "draft"})
      .eq("status", "scheduled").gt("scheduled_at", now).select("id");
    return error ? writeError(error.code) : privateJson({paused: data.length});
  }

  let existing: {id: string; status: string; publication_at: string | null; scheduled_at: string | null; published_at: string | null; updated_at: string} | undefined;
  if (request.method !== "POST") {
    if (typeof body.id !== "string" || !blogId.test(body.id)) return privateJson({message: "Article not found."}, 404);
    const {data, error} = await access.client.from("blog_posts").select("id,status,scheduled_at,publication_at,published_at,updated_at").eq("id", body.id).maybeSingle();
    if (error) return privateJson({message: "Could not load this article."}, 503);
    if (!data) return privateJson({message: "Article not found."}, 404);
    if (data.updated_at !== body.updated_at) return privateJson({message: "The article changed elsewhere. Reopen it before saving."}, 409);
    existing = data;
  }

  if (request.method === "DELETE" && existing) {
    const {data, error} = await access.client.from("blog_posts").delete().eq("id", existing.id).eq("updated_at", existing.updated_at).select("id").maybeSingle();
    if (error) return writeError(error.code);
    return data ? privateJson({deleted: true}) : privateJson({message: "The article changed elsewhere. Reopen it before deleting."}, 409);
  }

  const checked = validatePost(body);
  if (!checked.post) return privateJson({message: checked.message}, 422);
  const {post} = checked;
  const time = post.scheduled_at ? Date.parse(post.scheduled_at) : Infinity;
  if (post.status === "scheduled" && time <= Date.parse(now) && (existing?.status !== "scheduled" || Date.parse(existing.scheduled_at ?? "") !== time)) {
    return privateJson({message: "Choose a future IST time or use Publish now."}, 422);
  }
  const eligible = existing?.publication_at && Date.parse(existing.publication_at) <= Date.parse(now) ? existing.publication_at : null;
  const payload = {...post, published_at: post.status === "published" ? eligible ?? now : existing?.published_at ?? eligible ?? null};
  const query = existing
    ? access.client.from("blog_posts").update(payload).eq("id", existing.id).eq("updated_at", existing.updated_at)
    : access.client.from("blog_posts").insert(payload);
  const {data, error} = await query.select("id").maybeSingle();
  if (error) return writeError(error.code);
  return data ? privateJson(data, existing ? 200 : 201) : privateJson({message: "The article changed elsewhere. Reopen it before saving."}, 409);
}

export const POST = mutate;
export const PATCH = mutate;
export const DELETE = mutate;
