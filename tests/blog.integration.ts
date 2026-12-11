import {test, expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const admin = "/api/admin/blog";
const fixture = {
  title: "Controlled article", slug: "controlled-article", excerpt: "A practical fixture for publication tests.",
  content: "First paragraph.\n\n## Scope\n\nOne thing to check.\n\n### A detail\n\nUseful detail.\n\n## Handover\n\nMore advice.\n\n## Launch\n\n[Discuss a project](/contact).",
  featured_image: "/images/portfolio-social.jpg", image_alt: "SK.dev portfolio image", category: "Website planning",
  primary_keyword: "controlled article", secondary_keywords: ["website plans"], tags: ["Chennai"],
  seo_title: "Controlled article for publication tests", meta_description: "A description for the controlled article.",
  project_slugs: ["raaji-ladies-fashion"], status: "draft", featured: true,
};

test("an article becomes public at its scheduled instant and private preview is protected", async ({page, request}) => {
  const route = `/blog/${fixture.slug}`;
  expect((await request.get(admin)).status()).toBe(401);
  expect((await request.post(admin, {data: fixture})).status()).toBe(401);
  expect((await request.patch(admin, {data: {action: "pause-upcoming"}, headers: {origin: "https://other.example.test"}})).status()).toBe(403);
  await page.goto("/");
  await expect(page.locator("main a[href='/blog']")).toHaveCount(0);
  await page.getByRole("button", {name: "Open menu"}).click();
  await page.getByRole("link", {name: "Blog", exact: true}).click();
  await expect(page).toHaveURL(/\/blog$/);
  await expect(page.getByRole("heading", {name: "Blog."})).toBeVisible();
  await page.goto("/admin/blog");
  await page.getByLabel("Password", {exact: true}).fill("fixture-password");
  await page.getByRole("button", {name: "Sign in"}).click();
  await expect(page.getByRole("heading", {name: "Blog management"})).toBeVisible();
  const client = page.request;
  const future = new Date(Date.now() + 86_400_000 + 330 * 60_000).toISOString().slice(0, 16);
  const created = await client.post(admin, {data: {...fixture, status: "scheduled", scheduled_at: future}});
  expect(created.status()).toBe(201);
  const {id} = await created.json();
  const previewUrl = `/admin/blog/preview/${id}`;
  expect((await request.get(previewUrl)).status()).toBe(404);
  expect((await client.get(previewUrl)).headers()["x-robots-tag"]).toMatch(/noindex/);
  expect(await (await client.get(previewUrl)).text()).toContain("Private article preview");
  expect((await request.get(route)).status()).toBe(404);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(route);
  expect(await (await request.get("/blog")).text()).not.toContain(fixture.excerpt);
  const post = await (await client.get(`${admin}?id=${id}`)).json();

  // Confirm the database clock promotes the record without any Next.js or admin request changing its status.
  const tick = Math.ceil((Date.now() + 3500) / 1000) * 1000;
  const moved = await request.post("http://127.0.0.1:3003/test/blog-clock", {data: {id, due: new Date(tick).toISOString()}});
  expect(moved.ok()).toBe(true);
  expect((await request.get(route)).status()).toBe(404);
  await expect.poll(async () => (await request.get(route)).status(), {intervals: [100, 250, 500], timeout: 9000}).toBe(200);
  const html = await (await request.get(route)).text();
  expect(html).toContain(fixture.excerpt);
  expect(html).toContain('"@type":"BlogPosting"');
  expect(html).toContain('"@type":"BreadcrumbList"');
  expect(html).toContain(`href="https://sudhirkumar.me${route}"`);
  expect(html).not.toMatch(/name="robots" content="noindex/);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(route);
  expect(sitemap).not.toMatch(/\/admin|\/api|\/samples/);
  expect((await (await client.get(`${admin}?id=${id}`)).json()).status).toBe("scheduled");
  await page.goto("/blog");
  await expect(page.getByRole("link", {name: fixture.title})).toBeVisible();
  const axe = await new AxeBuilder({page}).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(axe.violations.map(item => item.id)).toEqual([]);
  for (const width of [390, 820, 1440]) {
    await page.setViewportSize({width, height: 920});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const feature = page.locator(".blog-feature");
    const image = await feature.locator(".blog-thumbnail").boundingBox();
    const copy = await feature.locator(".blog-card-copy").boundingBox();
    expect(image).toBeTruthy();
    expect(copy).toBeTruthy();
    if (width <= 700) expect(image!.y + image!.height).toBeLessThanOrEqual(copy!.y + 1);
    else expect(image!.x + image!.width).toBeLessThanOrEqual(copy!.x + 1);
  }
  await page.getByLabel("Search articles").fill("controlled");
  await page.getByRole("button", {name: "Search", exact: true}).click();
  await expect(page.getByRole("link", {name: fixture.title})).toBeVisible();
  await page.getByRole("link", {name: fixture.title}).click();
  await expect(page.getByRole("heading", {name: fixture.title, level: 1})).toBeVisible();
  await expect(page.getByRole("navigation", {name: "Table of contents"})).toBeVisible();
  await expect(page.getByRole("link", {name: "Raaji Ladies Fashion"})).toBeVisible();
  const revised = await (await client.get(`${admin}?id=${id}`)).json();
  expect((await client.patch(admin, {data: {...fixture, status: "archived", id, updated_at: post.updated_at}})).status()).toBe(409);
  expect((await client.patch(admin, {data: {...fixture, status: "archived", id, updated_at: revised.updated_at}})).status()).toBe(200);
  expect((await request.get(route)).status()).toBe(404);
  const archived = await (await client.get(`${admin}?id=${id}`)).json();
  expect((await client.delete(admin, {data: {id, updated_at: archived.updated_at}})).status()).toBe(200);
});

test("the scheduler rejects unauthenticated and incorrect bearer credentials", async ({request}) => {
  expect((await request.get("/api/cron/blog/daily")).status()).toBe(401);
  const response = await request.get("/api/cron/blog/recovery", {headers: {authorization: "Bearer incorrect-job-credential"}});
  expect(response.status()).toBe(401);
  expect(await response.json()).toEqual({ok: false});
  expect(response.headers()["cache-control"]).toBe("no-store");
  expect((await request.post("/api/admin/blog/publication")).status()).toBe(401);
});

test("blog browsing filters and pagination link to crawlable results", async ({page}) => {
  const client = page.request;
  expect((await client.post("/api/admin/session", {data: {email: "sudhirkumarjpml@gmail.com", password: "fixture-password"}})).ok()).toBe(true);
  const ids = [];
  try {
    for (let entry = 1; entry <= 11; entry++) {
      const response = await client.post(admin, {data: {...fixture, slug: `catalogue-example-${entry}`, title: `Catalogue Example ${entry}`,
        status: "published", category: entry % 2 ? "Retail" : "Services", featured: false}});
      expect(response.status()).toBe(201);
      ids.push((await response.json()).id as string);
    }
    await page.goto("/blog");
    const next = page.getByRole("link", {name: "Next"});
    await expect(next).toHaveAttribute("href", "/blog?page=2");
    await next.click();
    await expect(page.getByRole("navigation", {name: "Blog pagination"})).toContainText("Page 2 of 2");
    await page.getByLabel("Category").selectOption("Retail");
    await page.getByRole("button", {name: "Search", exact: true}).click();
    await expect(page).toHaveURL(/category=Retail/);
    await expect(page.locator(".blog-card")).toHaveCount(6);
    await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
  } finally {
    for (const id of ids) {
      const {updated_at} = await (await client.get(`${admin}?id=${id}`)).json();
      await client.delete(admin, {data: {id, updated_at}});
    }
  }
});

test("GA4 waits for consent and uses a public page path without the search query", async ({page}) => {
  const scripts: string[] = [];
  await page.route("https://www.googletagmanager.com/gtag/js?*", route => {
    scripts.push(route.request().url());
    return route.fulfill({contentType: "text/javascript", body: ""});
  });
  await page.goto("/blog?q=private-search-value");
  const consent = page.getByRole("button", {name: "Allow analytics"});
  await expect(consent).toBeVisible();
  expect(scripts).toHaveLength(0);
  await consent.click();
  await expect.poll(() => scripts.length).toBe(1);
  const events = () => page.evaluate(() => (window as Window & {dataLayer?: ArrayLike<unknown>[]}).dataLayer?.map(entry => Array.from(entry)));
  await expect.poll(events).toEqual(expect.arrayContaining([expect.arrayContaining(["event", "page_view", expect.objectContaining({page_location: "http://127.0.0.1:3002/blog"})])]));
  await page.locator("main ~ * a.floating-whatsapp, a.floating-whatsapp").click({modifiers: ["Control"]});
  await expect.poll(events).toEqual(expect.arrayContaining([expect.arrayContaining(["event", "whatsapp_cta_click"])]));
  expect(JSON.stringify(await events())).not.toMatch(/private-search-value|wa\.me|9600176771/);
  await page.getByRole("button", {name: "Analytics preferences"}).click();
  await page.getByRole("button", {name: "Decline analytics"}).click();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "ga-disable-G-FIXTUREABC"))).toBe(true);
});
