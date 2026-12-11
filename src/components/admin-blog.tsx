"use client";

import Link from "next/link";
import {useEffect, useRef, useState, type FormEvent} from "react";
import {projects} from "@/data/projects";
import {blogDate, blogStatuses, defaultBlogImage, defaultBlogImageAlt, effectiveBlogStatus, istInput,
  type BlogAdminPost, type BlogAdminSummary, type BlogStatus} from "@/lib/blog-shared";
import {AdminError, Login, load} from "./admin-dashboard";

const endpoint = "/api/admin/blog";
const publicationEndpoint = `${endpoint}/publication`;
type PublishingRun = {id: string; source: string; started_at: string; finished_at: string | null; status: string; published_count: number; notice_count: number; error: string | null};
type PublishingHistory = {recent: PublishingRun[]; automated: PublishingRun | null; failed: number; expired: number};
const statuses: Record<BlogStatus, string> = {draft: "Draft", scheduled: "Scheduled", published: "Published", archived: "Archived"};
const pageSize = 12;

function send<T>(method: string, fields: object) {
  return load<T>(endpoint, {method, headers: {"Content-Type": "application/json"}, body: JSON.stringify(fields)});
}

const textFields = [
  ["title", "Title", 160], ["slug", "URL slug", 100], ["excerpt", "Excerpt", 360],
  ["featured_image", "Featured image path", 250], ["image_alt", "Image description", 220],
  ["primary_keyword", "Primary keyword", 140], ["seo_title", "SEO title", 100], ["meta_description", "Meta description", 200],
] as const;

function PostEditor({post, categories, tags, busy, save, remove, close}: {post?: BlogAdminPost; categories: string[]; tags: string[];
  busy: boolean; save: (data: Record<string, unknown>) => Promise<void>; remove: () => Promise<void>; close: () => void;}) {
  const [status, setStatus] = useState<BlogStatus>(post?.status ?? "draft");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    const nextStatus = action === "publish" ? "published" : action === "unpublish" ? "draft" : action === "archive" ? "archived" : status;
    const publicNow = post?.publication_at && Date.parse(post.publication_at) <= Date.now();
    if ((action === "unpublish" || (publicNow && nextStatus === "draft")) && !confirm("Take this article offline and move it to drafts?")) return;
    if (nextStatus === "archived" && post?.status !== "archived" && !confirm("Archive this article? It will be removed from the public blog.")) return;
    if (action === "publish" && !confirm("Make this article public now?")) return;
    if (publicNow && form.get("slug") !== post.slug && !confirm("Change the address of this published article? Existing links will stop working.")) return;
    const list = (key: string) => String(form.get(key) ?? "").split(",").map(value => value.trim()).filter(Boolean);
    void save({...Object.fromEntries(form), id: post?.id, updated_at: post?.updated_at, status: nextStatus,
      tags: list("tags"), secondary_keywords: list("secondary_keywords"), project_slugs: form.getAll("project_slugs"), featured: form.has("featured")});
  }

  return <section className="admin-panel admin-blog-editor" aria-labelledby="blog-edit-title">
    <div className="admin-actions admin-blog-title"><h2 id="blog-edit-title">{post ? "Edit article" : "Create article"}</h2><button type="button" className="admin-action" onClick={close}>Close editor</button></div>
    <form onSubmit={submit}>
      <div className="admin-blog-fields">
        {textFields.map(([key, label, max]) => <label key={key}>{label}<input name={key} maxLength={max} required
          defaultValue={post?.[key] ?? (key === "featured_image" ? defaultBlogImage : key === "image_alt" ? defaultBlogImageAlt : "")} /></label>)}
        <label>Category<input name="category" list="blog-admin-categories" maxLength={60} required defaultValue={post?.category}/></label>
        <datalist id="blog-admin-categories">{categories.map(category => <option key={category} value={category}/>)}</datalist>
        <label>Tags (comma separated)<input name="tags" defaultValue={post?.tags.join(", ")}/></label>
        {tags.length > 0 && <p className="admin-muted admin-blog-wide">Existing tags: {tags.join(", ")}</p>}
        <label className="admin-blog-wide">Secondary keywords (comma separated)<input name="secondary_keywords" defaultValue={post?.secondary_keywords.join(", ")}/></label>
        <label className="admin-blog-wide">Article body<textarea rows={17} name="content" maxLength={45000} required defaultValue={post?.content} aria-describedby="blog-editor-help"/></label>
        <p className="admin-muted admin-blog-wide" id="blog-editor-help">Use ## and ### for headings, a new line for each paragraph, - for lists, **bold** for emphasis and [label](https://example.com) for links.</p>
        <label>Portfolio references<select name="project_slugs" multiple defaultValue={post?.project_slugs} size={Math.min(projects.length, 5)}>{projects.map(project => <option key={project.slug} value={project.slug}>{project.title}</option>)}</select></label>
        <label>Publication status<select value={status} onChange={event => setStatus(event.target.value as BlogStatus)}>{blogStatuses.map(value => <option key={value} value={value}>{statuses[value]}</option>)}</select></label>
        <label>Scheduled time (IST)<input type="datetime-local" name="scheduled_at" defaultValue={istInput(post?.scheduled_at ?? null)}/></label>
        <label className="admin-blog-checkbox"><input type="checkbox" name="featured" defaultChecked={post?.featured}/> Feature on the blog</label>
        {post && <p className="admin-muted admin-blog-wide">Canonical URL {post.canonical_url}</p>}
      </div>
      <div className="admin-actions">
        <button type="submit" className="admin-action primary" disabled={busy}>Save article</button>
        {post && <>
          <Link className="admin-action" href={`/admin/blog/preview/${post.id}`} target="_blank" rel="noopener noreferrer" prefetch={false}>Preview saved article</Link>
          <button type="submit" className="admin-action" value="publish" disabled={busy}>Publish now</button>
          <button type="submit" className="admin-action" value="unpublish" disabled={busy}>Move to draft</button>
          <button type="submit" className="admin-action" value="archive" disabled={busy}>Archive</button>
          <button type="button" className="admin-action admin-danger" disabled={busy} onClick={() => {if (confirm(`Permanently delete “${post.title}”?`)) void remove();}}>Delete permanently</button>
        </>}
      </div>
    </form>
  </section>;
}

export function AdminBlog() {
  const [mode, setMode] = useState<"loading" | "login" | "ready" | "error">("loading");
  const [posts, setPosts] = useState<BlogAdminSummary[]>([]);
  const [clock, setClock] = useState(0);
  const [filters, setFilters] = useState({q: "", category: "", status: ""});
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [selection, setSelection] = useState<BlogAdminPost | "new" | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [publishing, setPublishing] = useState<PublishingHistory>();
  const [publishingError, setPublishingError] = useState("");
  const editor = useRef<HTMLDivElement>(null);

  function failed(failure: unknown) {
    const message = failure instanceof Error ? failure.message : "The action could not be completed.";
    if (failure instanceof AdminError && [401, 403].includes(failure.status)) {
      setNotice(message);
      setSelection(null);
      setPosts([]);
      setMode("login");
    } else setError(message);
  }

  useEffect(() => {
    const controller = new AbortController();
    let timer: number | undefined;
    void load<{posts: BlogAdminSummary[]; now: number}>(endpoint, {signal: controller.signal}).then(result => {
      if (controller.signal.aborted) return;
      const offset = result.now - Date.now();
      setClock(result.now);
      setPosts(result.posts);
      setMode("ready");
      timer = window.setInterval(() => setClock(Date.now() + offset), 10_000);
    }).catch(failure => {
      if (controller.signal.aborted) return;
      failed(failure);
      if (!(failure instanceof AdminError) || ![401, 403].includes(failure.status)) setMode("error");
    });
    return () => {controller.abort(); window.clearInterval(timer);};
  }, [refresh]);

  useEffect(() => {
    if (mode !== "ready") return;
    const controller = new AbortController();
    const update = () => void load<PublishingHistory>(publicationEndpoint, {signal: controller.signal}).then(history => {
      if (controller.signal.aborted) return;
      setPublishing(history);
      setPublishingError("");
    }).catch(failure => {
      if (!controller.signal.aborted) setPublishingError(failure instanceof Error ? failure.message : "Publishing history is unavailable.");
    });
    update();
    const timer = window.setInterval(update, 30_000);
    return () => {controller.abort(); window.clearInterval(timer);};
  }, [mode, refresh]);

  const counts: Record<BlogStatus, number> = {draft: 0, scheduled: 0, published: 0, archived: 0};
  const visibleStatuses = new Map(posts.map(post => [post.id, effectiveBlogStatus(post, clock)]));
  for (const value of visibleStatuses.values()) counts[value]++;
  const order = (a: BlogAdminSummary, b: BlogAdminSummary) => (a.scheduled_at ?? "").localeCompare(b.scheduled_at ?? "");
  const upcoming = posts.filter(post => visibleStatuses.get(post.id) === "scheduled").sort(order);
  const overdue = posts.filter(post => post.status === "scheduled" && visibleStatuses.get(post.id) === "published").length;
  const calendar = posts.filter(post => post.campaign_day !== null && post.status !== "archived").sort((a, b) => (a.campaign_day ?? 0) - (b.campaign_day ?? 0));
  const categories = [...new Set(posts.map(post => post.category))].sort();
  const tags = [...new Set(posts.flatMap(post => post.tags))].sort();
  const matches = posts.filter(post => (!filters.status || visibleStatuses.get(post.id) === filters.status) && (!filters.category || post.category === filters.category) &&
    `${post.title} ${post.slug} ${post.category} ${post.tags.join(" ")}`.toLowerCase().includes(filters.q.trim().toLowerCase()))
    .sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at));
  const maxPage = Math.max(1, Math.ceil(matches.length / pageSize));
  const currentPage = Math.min(page, maxPage);

  async function operation(action: () => Promise<void>) {
    setError(""); setNotice(""); setBusy(true);
    try {await action();} catch (failure) {failed(failure);} finally {setBusy(false);}
  }

  function open(id?: string) {
    void operation(async () => {
      setSelection(id ? await load<BlogAdminPost>(`${endpoint}?id=${id}`) : "new");
      requestAnimationFrame(() => editor.current?.scrollIntoView({block: "start"}));
    });
  }

  if (mode === "login") return <Login notice={notice} onSuccess={() => {setNotice(""); setMode("loading"); setRefresh(value => value + 1);}}/>;
  if (mode === "loading") return <p className="admin-wrap admin-opening" role="status">Opening blog management…</p>;
  if (mode === "error") return <div className="admin-wrap admin-content"><p className="admin-error" role="alert">{error}</p><button className="admin-action" onClick={() => setRefresh(value => value + 1)}>Retry</button></div>;

  return <div className="admin-wrap admin-content admin-blog">
    <div className="admin-heading"><h1>Blog management</h1><div className="admin-actions">
      <button className="admin-action primary" onClick={() => open()} disabled={busy}>Create article</button>
      <button className="admin-action" disabled={busy} onClick={() => void operation(async () => {
        await load("/api/admin/session", {method: "DELETE"}); setSelection(null); setPosts([]); setMode("login");
      })}>Sign out</button>
    </div></div>
    {notice && <p className="admin-notice" role="status">{notice}</p>}{error && <p className="admin-error" role="alert">{error}</p>}
    <dl className="admin-counts">{[["Total articles", posts.length], ...blogStatuses.map(status => [statuses[status], counts[status]]), ["Overdue jobs", overdue]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <section className="admin-panel admin-blog-calendar" aria-labelledby="publication-monitor-title">
      <div className="admin-actions admin-blog-title"><h2 id="publication-monitor-title">Publishing monitor</h2>
        <button type="button" className="admin-action" disabled={busy} onClick={() => void operation(async () => {
          try {
            const result = await load<{busy: boolean; published: number; notices: number}>(publicationEndpoint, {method: "POST"});
            setNotice(result.busy ? "A publishing run is already in progress." : `Publishing check complete. ${result.published} promoted, ${result.notices} notifications sent.`);
          } finally {setRefresh(value => value + 1);}
        })}>Retry publishing</button></div>
      {publishingError && <p className="admin-error" role="status">{publishingError}</p>}
      <p>{publishing?.automated?.finished_at ? `Last successful automated run ${blogDate(publishing.automated.finished_at, true)}` : "No successful automated run recorded."}</p>
      <p>{publishing?.failed ?? 0} failed runs{publishing?.expired ? ` · ${publishing.expired} notifications need delivery review` : ""}</p>
      {publishing?.recent.length ? <details><summary>Recent execution logs</summary><ol>{publishing.recent.map(run => <li key={run.id}>
        <strong>{run.source} · {run.status}</strong><span>{blogDate(run.started_at, true)} · {run.published_count} promoted · {run.notice_count} notified</span>{run.error && <span>{run.error}</span>}
      </li>)}</ol></details> : null}
    </section>
    <section className="admin-panel admin-blog-calendar" aria-labelledby="blog-calendar-title">
      <div className="admin-actions admin-blog-title"><h2 id="blog-calendar-title">30-day editorial calendar</h2>
        <button className="admin-action" disabled={busy || !upcoming.length} onClick={() => {
          if (!confirm(`Pause all ${upcoming.length} upcoming articles and move them to drafts?`)) return;
          void operation(async () => {
            const result = await send<{paused: number}>("PATCH", {action: "pause-upcoming"});
            setNotice(`${result.paused} upcoming articles paused.`); setSelection(null); setRefresh(value => value + 1);
          });
        }}>Pause upcoming articles</button></div>
      <p>{upcoming[0]?.scheduled_at ? `Next publication ${blogDate(upcoming[0].scheduled_at, true)}` : "No upcoming publications."}</p>
      {calendar.length > 0 ? <ol>{calendar.map(post => <li key={post.id}>
        <button className="admin-action" disabled={busy} onClick={() => open(post.id)}>Day {post.campaign_day} · {post.title}</button>
        <span>{statuses[visibleStatuses.get(post.id) ?? post.status]}{post.scheduled_at && ` · ${blogDate(post.scheduled_at, true)}`}</span>
      </li>)}</ol> : <p className="admin-muted">The campaign calendar will appear after the launch seed is installed.</p>}
    </section>
    <div className="admin-workbench">
      <section className="admin-panel" aria-labelledby="blog-articles-title"><h2 id="blog-articles-title">Articles</h2>
        <div className="admin-filter"><label>Search<input type="search" value={filters.q} onChange={event => {setFilters({...filters, q: event.target.value}); setPage(1);}}/></label>
          <label>Status<select value={filters.status} onChange={event => {setFilters({...filters, status: event.target.value}); setPage(1);}}><option value="">All statuses</option>{blogStatuses.map(status => <option key={status} value={status}>{statuses[status]}</option>)}</select></label>
          <label>Category<select value={filters.category} onChange={event => {setFilters({...filters, category: event.target.value}); setPage(1);}}><option value="">All categories</option>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
        </div>
        {matches.length ? <ul className="admin-results">{matches.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(post => <li key={post.id}>
          <button type="button" disabled={busy} aria-pressed={selection !== "new" && selection?.id === post.id} onClick={() => open(post.id)}>
            <span><strong>{post.title}</strong><span>{post.category}{post.publication_at && ` · ${blogDate(post.publication_at, true)}`}</span></span>
            <span className="admin-status">{statuses[visibleStatuses.get(post.id) ?? post.status]}</span>
          </button></li>)}</ul> : <p className="admin-empty">No matching articles.</p>}
        {maxPage > 1 && <nav className="admin-pagination" aria-label="Article list pagination"><button className="admin-action" onClick={() => setPage(currentPage - 1)} disabled={currentPage <= 1}>Previous</button>
          <span>Page {currentPage} of {maxPage}</span><button className="admin-action" onClick={() => setPage(currentPage + 1)} disabled={currentPage >= maxPage}>Next</button></nav>}
      </section>
      <div ref={editor}>{selection && <PostEditor key={selection === "new" ? "create" : selection.id + selection.updated_at}
        post={selection === "new" ? undefined : selection} categories={categories} tags={tags} busy={busy} close={() => setSelection(null)}
        save={data => operation(async () => {
          const saved = await send<{id: string}>(selection === "new" ? "POST" : "PATCH", data);
          setSelection(await load<BlogAdminPost>(`${endpoint}?id=${saved.id}`));
          setNotice("Article saved."); setRefresh(value => value + 1);
        })}
        remove={() => operation(async () => {
          if (selection === "new") return;
          await send("DELETE", {id: selection.id, updated_at: selection.updated_at});
          setSelection(null); setNotice("Article deleted."); setRefresh(value => value + 1);
        })}/>}</div>
    </div>
  </div>;
}
