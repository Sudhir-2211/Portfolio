import {timingSafeEqual} from "node:crypto";
import {privateJson} from "@/lib/http";
import {runBlogPublication} from "@/lib/blog-publication";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request, {params}: {params: Promise<{source: string}>}) {
  const secret = process.env.CRON_SECRET;
  const provided = Buffer.from(request.headers.get("authorization") ?? "");
  if (!secret) {
    console.error("Blog cron is missing CRON_SECRET");
    return privateJson({ok: false}, 503);
  }
  const expected = Buffer.from(`Bearer ${secret}`);
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) return privateJson({ok: false}, 401);
  const {source} = await params;
  if (source !== "daily" && source !== "recovery") return privateJson({ok: false}, 404);
  const result = await runBlogPublication(source);
  return privateJson({ok: result.ok}, result.ok ? 200 : 503);
}
