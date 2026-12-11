import {access, readFile, writeFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {calendar, covers, articleImage} from "../content/blog/calendar.mjs";

export async function readEditorial() {
  return Promise.all(calendar.map(async ([slug, title, seoTitle, description, keyword, keywords, intent, location, category, cover], index) => {
    const content = (await readFile(new URL(`../content/blog/${slug}.md`, import.meta.url), "utf8")).trim();
    const images = cover.split(",").map(name => covers[name]);
    const [image, alt] = articleImage(index + 1, images[0]);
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

const istTimestamp = new Intl.DateTimeFormat("en-IN", {dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata"});
const firstPublication = Date.parse("2026-12-10T03:53:31.488Z");
const secondPublication = Date.parse("2026-12-11T03:30:00Z");

async function writeCalendar(entries) {
  const table = entries.map(({article, day, intent, location}) => {
    const date = day === 1 ? firstPublication : secondPublication + (day - 2) * 86_400_000;
    const related = [...new Set([...article.content.matchAll(/\]\(\/blog\/([a-z0-9-]+)\)/g)].map(match => match[1]))];
    const links = [...related.map(slug => `[${slug}](/blog/${slug})`), ...article.project_slugs.map(slug => `[${slug}](/projects/${slug})`)].join(", ");
    return `| ${day} | [${article.title}](/blog/${article.slug}) | ${article.primary_keyword} | ${intent} | ${location} | ${istTimestamp.format(date)} | ${day === 1 ? "Published on launch day" : "Scheduled at launch"} | ${links} |`;
  });
  const note = "This is the production launch schedule recorded on 10 December 2026. The admin dashboard shows current status and any subsequent editorial changes.";
  const output = ["# Chennai website development editorial calendar", "", note, "",
    "The first article was published immediately. All subsequent articles use 09:00 IST (03:30 UTC) from 11 December 2026 through 8 January 2027. Each article links to the contact page. Public article links appear when their destination becomes eligible.", "",
    "| Day | Article | Primary keyword | Search intent | Location | Publication date and time (IST) | Launch status | Internal links |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |", ...table, ""].join("\n");
  await writeFile(new URL("../BLOG_CONTENT_CALENDAR.md", import.meta.url), output);
}

async function main() {
  const entries = await readEditorial();
  await validateEditorial(entries);
  const [mode] = process.argv.slice(2);
  if (mode === "--check") {
    const words = entries.map(({article}) => article.content.split(/\s+/).length);
    console.log(`Validated ${words.length} articles (${Math.min(...words)}–${Math.max(...words)} words, ${words.reduce((a, b) => a + b, 0)} total).`);
    return;
  }
  if (mode === "--calendar") {
    await writeCalendar(entries);
    return;
  }
  throw new Error("Choose --check or --calendar. Manage production publication dates in /admin/blog.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {console.error(error.message); process.exitCode = 1;});
}
