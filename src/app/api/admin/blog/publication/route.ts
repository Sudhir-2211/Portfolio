import {requireAdmin} from "@/lib/admin";
import {runBlogPublication} from "@/lib/blog-publication";
import {privateJson, sameOrigin} from "@/lib/http";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const columns = "id,source,started_at,finished_at,status,published_count,notice_count,error";

export async function GET(request: Request) {
  const access = await requireAdmin(request);
  if (access.response) return access.response;
  const {client} = access;
  const [recent, automated, failed, expired] = await Promise.all([
    client.from("blog_publication_runs").select(columns).order("started_at", {ascending: false}).limit(12),
    client.from("blog_publication_runs").select(columns).neq("source", "manual").eq("status", "succeeded")
      .order("started_at", {ascending: false}).limit(1).maybeSingle(),
    client.from("blog_publication_runs").select("id", {count: "exact", head: true}).eq("status", "failed"),
    client.from("blog_publication_notices").select("post_id", {count: "exact", head: true}).is("sent_at", null)
      .lt("first_attempt_at", new Date(Date.now() - 23 * 3600_000).toISOString()),
  ]);
  if (recent.error || automated.error || failed.error || expired.error) {
    return privateJson({message: "Publishing history is temporarily unavailable."}, 503);
  }
  return privateJson({recent: recent.data, automated: automated.data, failed: failed.count ?? 0, expired: expired.count ?? 0});
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return privateJson({message: "Open the blog workspace to retry publishing."}, 403);
  const access = await requireAdmin(request);
  if (access.response) return access.response;
  const result = await runBlogPublication("manual");
  return result.ok ? privateJson(result) : privateJson({message: "Publishing encountered an error. See the latest run below."}, 503);
}
