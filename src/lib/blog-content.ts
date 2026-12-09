import {blogSlug} from "./blog-shared";

type TextBlock = {kind: "paragraph"; text: string};
type Heading = {kind: "heading"; text: string; level: 2 | 3; id: string};
type List = {kind: "list"; ordered: boolean; items: string[]};
export type BlogBlock = TextBlock | Heading | List;

export function parseBlogContent(source: string): BlogBlock[] {
  const blocks: BlogBlock[] = [];
  const headingIds = new Set<string>();
  let sectionExists = false;
  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    const previous = blocks.at(-1);
    if (!line) continue;
    const heading = line.match(/^(#{2,3})\s+(.+)$/);
    if (heading) {
      const level = heading[1] === "###" && sectionExists ? 3 : 2;
      const text = heading[2];
      const base = text.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
      let id = base;
      for (let suffix = 2; headingIds.has(id); suffix++) id = `${base}-${suffix}`;
      headingIds.add(id);
      sectionExists = true;
      blocks.push({kind: "heading", level, text, id: `section-${id}`});
      continue;
    }
    const item = line.match(/^([-*]|\d+\.)\s+(.+)$/);
    if (item) {
      const ordered = item[1].endsWith(".");
      if (previous?.kind === "list" && previous.ordered === ordered) previous.items.push(item[2]);
      else blocks.push({kind: "list", ordered, items: [item[2]]});
      continue;
    }
    blocks.push({kind: "paragraph", text: line});
  }
  return blocks;
}

export function safeEditorialUrl(value: string) {
  const local = /^\/(?!\/)[a-zA-Z0-9/_#-]*$/;
  if (local.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return undefined;
    if (url.hostname === "sudhirkumar.me" || url.hostname === "www.sudhirkumar.me") {
      const path = url.pathname + url.hash;
      return local.test(path) ? path : undefined;
    }
    return url.href;
  } catch {
    return undefined;
  }
}

export function linkedArticleSlug(href: string) {
  const slug = href.startsWith("/blog/") ? href.slice(6) : "";
  return blogSlug.test(slug) ? slug : undefined;
}

const inlinePattern = /\[([^\]\n]+)\]\(([^\s)]+)\)|\*\*([^*\n]+)\*\*/g;

export function inlineBlogSegments(text: string) {
  const result: {text: string; href?: string; bold?: boolean}[] = [];
  let end = 0;
  for (const match of text.matchAll(inlinePattern)) {
    if (end < match.index) result.push({text: text.slice(end, match.index)});
    result.push(match[3] ? {text: match[3], bold: true} : {text: match[1], href: safeEditorialUrl(match[2])});
    end = match.index + match[0].length;
  }
  if (end < text.length) result.push({text: text.slice(end)});
  return result;
}

export function editorialSlugs(blocks: BlogBlock[]) {
  const slugs = new Set<string>();
  for (const block of blocks) {
    const lines = block.kind === "list" ? block.items : [block.text];
    for (const line of lines) {
      for (const {href} of inlineBlogSegments(line)) {
        const slug = href && linkedArticleSlug(href);
        if (slug) slugs.add(slug);
      }
    }
  }
  return [...slugs].slice(0, 40);
}

export function estimateBlogReadingTime(content: string) {
  return Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 220));
}
