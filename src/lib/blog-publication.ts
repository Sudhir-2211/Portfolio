import "server-only";

import {revalidatePath} from "next/cache";
import {site, siteUrl} from "@/config/site";
import {blogDate, blogSlug} from "./blog-shared";
import {enquiryWriter} from "./supabase-server";

type Publication = {id: string; title: string; slug: string; published_at: string};
type Run = {busy?: boolean; run_id?: string; published_count: number; pending: Publication[]};
export type PublicationSource = "daily" | "recovery" | "manual";

async function sendNotice(key: string, subject: string, text: string) {
  const {RESEND_API_KEY, CONTACT_FROM} = process.env;
  if (!RESEND_API_KEY || !CONTACT_FROM) throw new Error("Resend sender configuration is missing");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(5_000),
    headers: {Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": key},
    body: JSON.stringify({from: CONTACT_FROM, to: [site.email], subject, text}),
  }).catch(() => {throw new Error("Resend request timed out or could not connect");});
  if (!response.ok) throw new Error(`Resend returned HTTP ${response.status}`);
  const data = await response.json().catch(() => null);
  if (typeof data?.id !== "string") throw new Error("Resend response is missing a delivery reference");
  return data.id as string;
}

function invalidatePublication(posts: Publication[]) {
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  for (const post of posts) if (blogSlug.test(post.slug)) revalidatePath(`/blog/${post.slug}`);
  // A recovery run can promote more rows than one batch of pending notifications.
  revalidatePath("/blog/[slug]", "page");
}

async function verifySitemap() {
  if (!siteUrl) throw new Error("The canonical site URL is missing");
  const response = await fetch(new URL("/sitemap.xml", siteUrl), {cache: "no-store", signal: AbortSignal.timeout(7_000)}).catch(() => null);
  if (!response?.ok) throw new Error("The public sitemap check failed");
  return new Set([...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]));
}

async function verifyArticle(url: string) {
  const response = await fetch(url, {method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(6_000)}).catch(() => null);
  if (!response?.ok || response.redirected) throw new Error("The public article check failed");
}

export async function runBlogPublication(source: PublicationSource) {
  const client = enquiryWriter();
  let runId: string | undefined;
  let count = 0;
  let notices = 0;
  let failure: string | null = null;

  try {
    if (!client) throw new Error("The server database connection is missing");
    const {data, error} = await client.rpc("begin_blog_publication", {p_source: source});
    if (error || !data) throw new Error("Supabase could not start the publication transaction");
    const run = data as Run;
    if (run.busy) return {ok: true, busy: true, published: 0, notices: 0};
    if (!run.run_id) throw new Error("Supabase returned no publication run ID");
    runId = run.run_id;
    count = run.published_count;
    if (count || run.pending.length) invalidatePublication(run.pending);

    if (run.pending.length) {
      const indexed = await verifySitemap();
      // Finish small batches in parallel so the execution deadline includes acknowledgement writes.
      const results = await Promise.allSettled(run.pending.map(async post => {
        const acknowledge = async (provider: string | null, error: string | null) => {
          const result = await client.rpc("record_blog_publication_notice", {p_run: run.run_id, p_post: post.id, p_provider: provider, p_error: error});
          if (result.error || result.data !== true) throw new Error("Supabase could not record a notification attempt");
        };
        try {
          const url = new URL(`/blog/${post.slug}`, siteUrl).href;
          if (!indexed.has(url)) throw new Error("The article is missing from the public sitemap");
          await verifyArticle(url);
          await acknowledge(null, null);
          const provider = await sendNotice(`portfolio-blog/${post.id}`, `Article published — ${post.title}`,
            `${post.title}\nPublished ${blogDate(post.published_at, true)}\n${url}\nSitemap verification: present`);
          await acknowledge(provider, null);
          notices++;
        } catch (error) {
          const message = error instanceof Error ? error.message : "Article notification failed";
          await acknowledge(null, message);
          throw new Error(`${post.slug}: ${message}`);
        }
      }));
      const errors = results.flatMap(result => result.status === "rejected" ? [String(result.reason.message)] : []);
      if (errors.length) throw new Error(errors.join(" | ").slice(0, 350));
    }
  } catch (error) {
    failure = error instanceof Error ? error.message.slice(0, 350) : "Unexpected publishing error";
  }

  let incident: string | null = null;
  if (client && runId) {
    const result = await client.rpc("finish_blog_publication", {p_run: runId, p_error: failure});
    if (result.error) failure ??= "Supabase could not record the publication result";
    else incident = result.data as string | null;
  }
  if (failure) {
    console.error("Blog publication failed", {source, runId, published: count, error: failure});
    if (incident || !runId) {
      try {
        const key = incident ?? `database-${new Date().toISOString().slice(0, 10)}`;
        await sendNotice(`portfolio-blog-alert/${key}`, "Blog publishing needs attention",
          `Automatic publishing encountered an error.\n\n${siteUrl ?? "https://sudhirkumar.me"}/admin/blog`);
        if (incident) await client?.rpc("record_blog_publication_alert", {p_incident: incident});
      } catch {
        console.error("Blog publication failure alert could not be sent", {source, runId});
      }
    }
  } else console.info("Blog publication completed", {source, runId, published: count, notices});

  return {ok: !failure, busy: false, runId, published: count, notices};
}
