import {access, readFile, writeFile} from "node:fs/promises";
import {loadEnvFile} from "node:process";
import {pathToFileURL} from "node:url";
import {createClient} from "@supabase/supabase-js";
import {calendar, covers} from "../content/blog/calendar.mjs";

export async function readEditorial() {
  return Promise.all(calendar.map(async ([slug, title, seoTitle, description, keyword, keywords, intent, location, category, cover], index) => {
    const content = (await readFile(new URL(`../content/blog/${slug}.md`, import.meta.url), "utf8")).trim();
    const images = cover.split(",").map(name => covers[name]);
    const [image, alt] = images[0];
    const tags = [...new Set([category, ...location.split(", ")])];
    const article = {slug, title, seo_title: seoTitle, meta_description: description, excerpt: description, content,
      primary_keyword: keyword, secondary_keywords: keywords.split(", "), category, tags, featured_image: `/images/${image}`,
      image_alt: alt, author: "Sudhir Kumar J", project_slugs: [...new Set(images.flatMap(cover => cover[2]))]};
    return {article, day: index + 1, intent, location};
  }));
}

export async function validateEditorial(entries) {
  if (entries.length !== 30) throw new Error("Expected 30 articles.");
  const posts = entries.map(entry => entry.article);
  const slugs = new Set(posts.map(post => post.slug));
  for (const key of ["slug", "title", "seo_title", "meta_description", "content"]) {
    if (new Set(posts.map(post => post[key])).size !== 30) throw new Error(`Duplicate ${key} in the calendar.`);
  }
  await Promise.all(posts.map(async post => {
    await access(new URL(`../public${post.featured_image}`, import.meta.url));
    if (post.content.split(/\s+/).length < 580 || (post.content.match(/^## /gm) ?? []).length < 4 || !post.content.endsWith(".")) {
      throw new Error(`${post.slug} needs a complete article body.`);
    }
    if (!post.content.includes("](/contact)") || !post.project_slugs.length) throw new Error(`${post.slug} needs an enquiry CTA and portfolio reference.`);
    for (const match of post.content.matchAll(/\]\(\/blog\/([a-z0-9-]+)\)/g)) {
      if (!slugs.has(match[1]) || match[1] === post.slug) throw new Error(`Invalid related guide in ${post.slug}: ${match[1]}`);
    }
  }));
}

const ist = new Intl.DateTimeFormat("en-IN", {dateStyle: "medium", timeZone: "Asia/Kolkata"});
const istTimestamp = new Intl.DateTimeFormat("en-IN", {dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata"});

async function writeCalendar(entries, firstPublication) {
  const table = entries.map(({article, day, intent, location}) => {
    const date = firstPublication ? ist.format(new Date(Date.parse(firstPublication) + (day - 1) * 86_400_000)) : `Deployment day + ${day}`;
    const related = [...new Set([...article.content.matchAll(/\]\(\/blog\/([a-z0-9-]+)\)/g)].map(match => match[1]))];
    const links = [...related.map(slug => `[${slug}](/blog/${slug})`), ...article.project_slugs.map(slug => `[${slug}](/projects/${slug})`)].join(", ");
    return `| ${day} | [${article.title}](/blog/${article.slug}) | ${article.primary_keyword} | ${intent} | ${location} | ${date} | ${firstPublication ? "Initial schedule recorded" : "Ready to schedule"} | ${links} |`;
  });
  const note = firstPublication ? `The recorded launch schedule begins on ${istTimestamp.format(new Date(firstPublication))} IST. The admin dashboard shows current status and any schedule edits.`
    : "The 30 articles are ready to seed. Publication starts on the next Chennai calendar day after a verified production deployment. The date column uses the launch-relative schedule until production activation.";
  const output = ["# Chennai website development editorial calendar", "", note, "",
    "The daily slot is 09:00 IST (03:30 UTC). Each article links to the contact page. Public article links appear as soon as their destination is eligible. Portfolio links point to the case studies, which identify client work and demonstrations.", "",
    "| Day | Article | Primary keyword | Search intent | Location | Publication date (IST) | Status | Internal links |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |", ...table, ""].join("\n");
  await writeFile(new URL("../BLOG_CONTENT_CALENDAR.md", import.meta.url), output);
}

function verifiedDeploymentTime(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) {
    throw new Error("Use an ISO 8601 deployment timestamp with an explicit time zone.");
  }
  const date = new Date(value);
  if (!Number.isFinite(+date) || +date > Date.now()) throw new Error("Use the timestamp of a completed production deployment.");
  return date.toISOString();
}

async function main() {
  const entries = await readEditorial();
  await validateEditorial(entries);
  const [mode, timestamp] = process.argv.slice(2);
  if (mode === "--check") {
    const words = entries.map(({article}) => article.content.split(/\s+/).length);
    console.log(`Validated ${words.length} articles (${Math.min(...words)}–${Math.max(...words)} words, ${words.reduce((a, b) => a + b, 0)} total).`);
    return;
  }
  if (mode === "--calendar") {
    await writeCalendar(entries, timestamp && verifiedDeploymentTime(timestamp));
    return;
  }
  if (mode !== "--activate-production") throw new Error("Choose --check, --calendar, or --activate-production <verified-production-ready-timestamp>.");
  const deployment = verifiedDeploymentTime(timestamp);
  try {loadEnvFile(".env.local");} catch (error) {if (error.code !== "ENOENT") throw error;}
  const url = new URL(process.env.SUPABASE_URL ?? "");
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url.protocol !== "https:" || !url.hostname.endsWith(".supabase.co") || !key || url.username || url.password) {
    throw new Error("Set the existing hosted Supabase project URL and server key in the environment or ignored .env.local.");
  }

  const live = await fetch("https://sudhirkumar.me/blog", {redirect: "error", cache: "no-store", signal: AbortSignal.timeout(12_000)});
  if (!live.ok || !(await live.text()).includes('rel="canonical" href="https://sudhirkumar.me/blog"')) {
    throw new Error("The production blog must be available with its canonical URL before the campaign can start.");
  }
  const client = createClient(url.origin, key, {auth: {autoRefreshToken: false, persistSession: false}});
  const {data, error} = await client.rpc("install_blog_calendar", {p_deployed_at: deployment, p_posts: entries.map(entry => entry.article)});
  if (error) throw new Error(`Supabase did not activate the calendar (${error.code ?? "request failed"}). ${error.message}`);
  console.log(JSON.stringify(data, null, 2));
  console.log(`First: ${istTimestamp.format(new Date(data.first_publication_at))} IST`);
  console.log(`Last: ${istTimestamp.format(new Date(data.last_publication_at))} IST`);
  await writeCalendar(entries, data.first_publication_at);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {console.error(error.message); process.exitCode = 1;});
}
