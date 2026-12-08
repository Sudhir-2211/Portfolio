import { test, expect, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {sampleHref,samplePages,type SampleSlug} from "../src/data/samples";

const work = [
  ["raaji-ladies-fashion", "Raaji Ladies Fashion", null],
  ["daylight-dental", "Daylight Dental", "Feel at ease"],
  ["fieldnote-academy", "Fieldnote Academy", "A place to grow"],
  ["stillwell-properties", "Stillwell Properties", "Homes with"],
] as const;

const exampleDate=()=>new Date(Date.now()+14*86400000).toISOString().slice(0,10);
async function completeExampleContact(form: Locator){
  await form.getByLabel("Example name").fill("Alex Sample");
  await form.getByLabel("Example email").fill("alex@example.com");
}

test("homepage, library filters and case study navigation", async ({page}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", {level:1, name:"Design. Develop. Deliver."})).toBeVisible();
  await expect(page.locator("#about .about-story")).toContainText("Artificial Intelligence and Machine Learning at SRM Institute of Science and Technology, Kattankulathur");
  await page.getByRole("link", {name:"View Projects", exact:true}).click();
  await expect(page).toHaveURL(/\/projects$/);
  const library = page.getByRole("region", {name:"Project library"});
  await expect(library.locator("article")).toHaveCount(4);
  await library.getByRole("button", {name:"Completed Work"}).click();
  await expect(library.locator("article")).toHaveCount(1);
  await library.getByRole("button", {name:"Website Samples"}).click();
  await expect(library.locator("article")).toHaveCount(3);
  await library.getByRole("heading", {name:"Daylight Dental"}).getByRole("link").click();
  await expect(page).toHaveURL(/\/projects\/daylight-dental$/);
  await page.getByRole("link", {name:/Next project/}).click();
  await expect(page).toHaveURL(/\/projects\/fieldnote-academy$/);
});

test("case studies, screenshot availability, public actions and demo indexing", async ({page, request}) => {
  for (const [slug,title,heading] of work) {
    const response = await page.goto(`/projects/${slug}`);
    expect(response?.ok()).toBeTruthy();
    await expect(page.getByRole("heading", {level:1})).toContainText(title);
    await expect(page.getByRole("heading", {name:"Project overview."})).toBeVisible();
    const images = page.getByRole("region", {name:"Project screenshots"}).getByRole("img");
    await expect(images).toHaveCount(2);
    for (const image of await images.all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    }
    if (heading) {
      await page.getByRole("link", {name:"Open interactive demo"}).click();
      await expect(page.getByRole("heading", {level:1})).toContainText(heading);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      await page.getByRole("link", {name:"Return to portfolio"}).click();
      await expect(page).toHaveURL(/\/projects$/);
    } else {
      const live=page.getByRole("link", {name:"Visit live website"});
      await expect(live).toHaveAttribute("href", "https://raajifashion.studio/");
      await expect(live).toHaveAttribute("target","_blank");
    }
  }
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Disallow:");
});

test("dental treatment navigation, comparison, gallery and local appointment booking", async ({page}) => {
  const posts:string[]=[];
  page.on("request",request=>{if(request.method()==="POST")posts.push(request.url());});
  await page.goto("/samples/daylight-dental");
  await page.getByRole("link",{name:"Explore treatments",exact:true}).click();
  await page.getByRole("heading",{name:"Cosmetic dentistry",exact:true}).click();
  await expect(page).toHaveURL(/treatments\/cosmetic-dentistry$/);
  const range=page.getByRole("slider");
  const position=await range.inputValue();
  await range.press("ArrowRight");
  expect(Number(await range.inputValue())).toBeGreaterThan(Number(position));
  await page.getByRole("link",{name:"Plan a consultation"}).click();
  await expect(page.getByLabel("Care topic")).toHaveValue("Cosmetic dentistry");
  await page.getByLabel("Preferred date").fill(exampleDate());
  await page.getByLabel("Example time").selectOption("11:00");
  await page.getByRole("button",{name:"Continue"}).click();
  await completeExampleContact(page.locator("#appointments"));
  await page.getByRole("button",{name:"Preview appointment"}).click();
  await expect(page.locator("#appointments").getByRole("status")).toContainText("No appointment was booked.");
  await page.getByRole("navigation",{name:"Daylight Dental navigation",exact:true}).getByRole("link",{name:"Our clinic"}).click();
  await page.getByRole("button",{name:"Next photo"}).click();
  await expect(page.getByText("2 / 3",{exact:true})).toBeVisible();
  expect(posts).toEqual([]);
});

test("school programmes, campus navigation, calendar and local admissions", async ({page}) => {
  await page.goto("/samples/fieldnote-academy");
  await page.getByRole("link",{name:"Explore primary years"}).click();
  await expect(page.getByRole("heading",{level:1})).toHaveText("Primary years");
  await page.getByRole("link",{name:"Admission enquiry"}).click();
  await page.getByLabel("Programme").selectOption("Primary years");
  await page.getByRole("button",{name:"Continue"}).click();
  await completeExampleContact(page.locator(".demo-form"));
  await page.getByRole("button",{name:"Preview admissions"}).click();
  await expect(page.getByRole("status")).toContainText("No application or enquiry was submitted.");
  const nav=page.getByRole("navigation",{name:"Fieldnote Academy navigation",exact:true});
  await nav.getByRole("link",{name:"Campus",exact:true}).click();
  await page.getByRole("button",{name:/Science laboratories/}).click();
  await expect(page.getByRole("heading",{name:"Science laboratories"})).toBeVisible();
  await nav.getByRole("link",{name:"School life"}).click();
  await page.getByLabel("Calendar month").selectOption("October");
  await expect(page.getByText("1 sample event")).toBeVisible();
  await page.getByText("Inquiry exhibition",{exact:true}).click();
  await expect(page.getByText(/Students present example investigations/)).toBeVisible();
});

test("property filters, empty state and contextual enquiry", async ({page}) => {
  await page.goto("/samples/stillwell-properties");
  await page.getByRole("button",{name:"Next featured property"}).click();
  await expect.poll(()=>page.locator(".property-rail").evaluate(el=>el.scrollLeft)).toBeGreaterThan(20);
  await page.getByRole("link",{name:"Find a property"}).click();
  await page.getByLabel("Property type").selectOption("Apartment");
  await expect(page.getByRole("heading", {name:"The Linen Loft"})).toBeVisible();
  await page.getByLabel("Listing type").selectOption("Buy");
  await expect(page.getByText("No properties match these filters.")).toBeVisible();
  await page.getByRole("button", {name:"Clear filters"}).click();
  await expect(page.getByText("3 properties")).toBeVisible();
  await page.getByLabel("Location",{exact:true}).selectOption("Westbank");
  await page.getByRole("searchbox").fill("seaplane");
  await expect(page.getByText("0 properties")).toBeVisible();
  await page.getByRole("searchbox").fill("courtyard");
  await expect(page.getByText("1 property")).toBeVisible();
  await page.getByRole("link",{name:"Explore Juniper Row"}).click();
  await page.getByRole("button",{name:"Next photo"}).click();
  await expect(page.getByText("2 / 3",{exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Patio",exact:true}).click();
  await expect(page.getByText(/Patio selected on the illustrative plan/)).toBeVisible();
  const booking=page.locator("#viewings");
  await expect(booking.getByLabel("Property")).toHaveValue("Juniper Row");
  await booking.getByLabel("Preferred date").fill(exampleDate());
  await booking.getByLabel("Example time").selectOption("14:30");
  await booking.getByRole("button",{name:"Continue"}).click();
  await completeExampleContact(booking);
  await booking.getByRole("button",{name:"Preview site visit"}).click();
  await expect(booking.getByRole("status")).toContainText("No site visit was booked.");
});

test("every standalone sample URL is reachable and excluded from indexing", async ({request}) => {
  const paths=(Object.keys(samplePages) as SampleSlug[]).flatMap(slug=>samplePages[slug].map(path=>sampleHref(slug,path)));
  for(const path of paths){
    const response=await request.get(path);
    expect(response.status(),path).toBe(200);
    expect(await response.text(),path).toContain('content="noindex, follow"');
  }
});

test("Raaji opens the new website in a separate tab from each portfolio surface",async ({page,context})=>{
  const expected="https://raajifashion.studio/";
  await context.route(expected,route=>route.fulfill({body:"Raaji link target",contentType:"text/plain"}));
  await page.emulateMedia({reducedMotion:"reduce"});
  for(const [path,label] of [["/","Live website"],["/projects","Live website"],["/projects/raaji-ladies-fashion","Visit live website"]]){
    await page.goto(path);
    const link=page.getByRole("link",{name:label,exact:true});
    await expect(link).toHaveAttribute("href",expected);
    const [popup]=await Promise.all([page.waitForEvent("popup"),link.click()]);
    await popup.waitForLoadState();
    expect(popup.url()).toBe(expected);
    await popup.close();
  }
});

test("sample mobile navigation, appointment action and no overflow",async ({page})=>{
  await page.setViewportSize({width:320,height:812});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/samples/daylight-dental");
  await expect(page.locator(".dental-mobile-book")).toBeInViewport();
  await page.locator(".demo-mobile-nav summary").click();
  const nav=page.getByRole("navigation",{name:"Daylight Dental mobile navigation"});
  await expect(nav).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(nav).toBeHidden();
  await page.locator(".dental-mobile-book").click();
  await expect(page).toHaveURL(/appointments$/);
  await expect(page.locator(".dental-mobile-book")).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("contact client and server validation, unavailable delivery and honeypot", async ({page,request}) => {
  await page.goto("/contact");
  const configured = await page.getByRole("button", {name:"Send enquiry",exact:true}).isVisible();
  const submit = page.getByRole("button", {name:configured ? "Send enquiry" : "Check enquiry",exact:true});
  await submit.click();
  await expect(page.getByLabel("Full name", {exact:true})).toBeFocused();
  await expect(page.getByText(/Enter a valid email/)).toBeVisible();
  if (!configured) {
    await page.getByLabel("Full name", {exact:true}).fill("Alex Sample");
    await page.getByLabel("Email", {exact:true}).fill("alex@example.com");
    await page.getByLabel("Phone with country code").fill("+91 98765 43210");
    await page.getByLabel("Project type").selectOption("Business website");
    await page.getByLabel("Project details").fill("I’d like help building a small business website.");
    await page.getByRole("checkbox").check();
    await submit.click();
    await expect(page.getByText(/Your message was not sent/)).toBeVisible();
  }
  const values = {name:"Alex Sample",email:"alex@example.com",phone:"+919876543210",projectType:"Business website",message:"I would like help building a small business website.",consent:true};
  expect((await request.post("/api/contact",{data:{}})).status()).toBe(422);
  if (!configured) expect((await request.post("/api/contact",{data:values})).status()).toBe(503);
  expect((await request.post("/api/contact",{data:{...values,website:"spam"}})).status()).toBe(400);
  expect((await request.post("/api/contact",{data:values,headers:{origin:"https://example.com"}})).status()).toBe(403);
});

test("published contact links, first-year offer, and private admin indexing",async ({page,request,context})=>{
  const prefix="https://wa.me/919600176771";
  const message="Hi Sudhir, I came across your portfolio and would like to discuss a website development project.";
  await context.route(prefix+"?*",route=>route.fulfill({status:200,body:"WhatsApp link target"}));
  await page.goto("/");
  await expect(page.getByRole("heading",{name:"FREE Domain & Hosting for the First Year"})).toHaveCount(2);
  const floating=page.getByRole("link",{name:"Chat with Sudhir on WhatsApp"});
  const [popup]=await Promise.all([page.waitForEvent("popup"),floating.click()]);
  await popup.waitForLoadState();
  const href=new URL(popup.url());
  expect(href.origin+href.pathname).toBe(prefix);
  expect(href.searchParams.get("text")).toBe(message);
  await popup.close();
  await page.goto("/contact");
  await expect(page.getByRole("heading",{name:"FREE Domain & Hosting for the First Year"})).toBeVisible();
  await expect(page.getByRole("main").getByRole("link",{name:"sudhirkumarjpml@gmail.com"})).toHaveAttribute("href","mailto:sudhirkumarjpml@gmail.com");
  const admin=await request.get("/admin");
  expect(admin.headers()["x-robots-tag"]).toContain("noindex");
  const api=await request.get("/api/admin/enquiries");
  expect([401,503]).toContain(api.status());
  expect(api.headers()["cache-control"]).toContain("no-store");
});

test("mobile menu, anchors, Escape, skip link and reduced motion", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", {name:"Skip to content"})).toBeFocused();
  const menu = page.getByRole("button", {name:"Open menu"});
  await menu.click();
  await expect(page.getByRole("navigation", {name:"Site navigation"})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole("navigation", {name:"Site navigation"}).getByRole("link", {name:"Services"}).click();
  await expect(page).toHaveURL(/#services$/);
  await expect(menu).toHaveAttribute("aria-expanded","false");
  await expect(page.getByRole("heading", {name:"What I can build."})).toBeInViewport();
  expect(await page.locator(".hero-letter").first().evaluate(el=>getComputedStyle(el).transform)).toBe("none");
});

test("all route types fit the seven requested viewport widths", async ({page}) => {
  for (const width of [320,375,390,768,1024,1440,1920]) {
    await page.setViewportSize({width,height:900});
    for (const path of ["/","/projects","/projects/raaji-ladies-fashion","/samples/daylight-dental","/samples/fieldnote-academy","/samples/stillwell-properties","/contact"]) {
      await page.goto(path,{waitUntil:"domcontentloaded"});
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${path} at ${width}px`).toBeLessThanOrEqual(width);
    }
  }
});

test("custom 404 and homepage readable with JavaScript disabled", async ({browser,page,baseURL}) => {
  const response = await page.goto("/missing-portfolio-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", {name:"Page not found."})).toBeVisible();
  const context = await browser.newContext({javaScriptEnabled:false});
  try {
    const offlineJS = await context.newPage();
    await offlineJS.goto(baseURL!);
    await expect(offlineJS.getByRole("heading", {level:1})).toBeVisible();
    const service = offlineJS.getByText("Business websites",{exact:true});
    await service.scrollIntoViewIfNeeded();
    await expect(service).toBeVisible();
  } finally {await context.close();}
});

for (const path of ["/","/projects","/contact","/projects/daylight-dental","/samples/daylight-dental","/samples/fieldnote-academy","/samples/stillwell-properties"]) {
  test(`axe WCAG AA ${path}`, async ({page}) => {
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto(path);
    const results = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
    expect(results.violations.map(({id,nodes}) => [id,nodes.map(node => node.target)])).toEqual([]);
  });
}

test("desktop gallery pins, scrolls horizontally and releases on every route change", async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/");
  await expect.poll(()=>page.evaluate(()=>sessionStorage.getItem("sk-intro"))).toBe("played");
  await expect(page.getByTestId("intro-curtain")).toBeHidden();
  const stage = page.locator(".gallery-stage");
  for (let count=0;count<3;count++) {
    await expect(stage).toHaveClass(/is-choreographed/);
    await expect(page.locator(".gallery-scroll.is-pinned")).toHaveCount(1);
    const top = await stage.evaluate(el=>el.getBoundingClientRect().top+scrollY);
    await page.evaluate(y=>window.scrollTo({top:y+570,behavior:"instant"}),top);
    await expect.poll(()=>page.locator(".gallery-track").evaluate(el=>new DOMMatrixReadOnly(getComputedStyle(el).transform).m41)).toBeLessThan(-150);
    await expect.poll(()=>stage.evaluate(el=>Math.round(el.getBoundingClientRect().top))).toBe(88);
    await page.getByRole("button",{name:"Open menu"}).click();
    await page.getByRole("navigation",{name:"Site navigation"}).getByRole("link",{name:"Projects"}).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.locator(".gallery-scroll.is-pinned")).toHaveCount(0);
    await expect(page.getByRole("dialog",{name:"Site menu"})).toBeHidden();
    await page.getByRole("banner").getByRole("link",{name:"SK.dev"}).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByTestId("intro-curtain")).toBeHidden();
  }
  expect(await page.evaluate(()=>sessionStorage.getItem("sk-intro"))).toBe("played");
});

test("touch and reduced motion keep the gallery vertical and disclosures usable", async ({browser,baseURL}) => {
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:"reduce"});
  try {
    const page=await context.newPage();
    await page.goto(baseURL!);
    await expect(page.getByTestId("intro-curtain")).toBeHidden();
    await expect(page.locator(".gallery-stage")).not.toHaveClass(/is-choreographed/);
    const service=page.getByText("E-commerce development",{exact:true});
    await service.tap();
    await expect(page.getByText(/Product catalogues, storefronts/)).toBeVisible();
    await service.tap();
    await expect(page.getByText(/Product catalogues, storefronts/)).toBeHidden();
  } finally {await context.close();}
});

test("excluded analysis projects have no live routes", async ({request}) => {
  for (const name of ["uk-music-market-analysis","6g-manufacturing-analysis"]) {
    const response=await request.get("/projects/"+name);
    expect(response.status()).toBe(404);
  }
});

test("full-screen menu passes automated accessibility checks", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.getByRole("button",{name:"Open menu"}).click();
  const dialog=page.getByRole("dialog",{name:"Site menu"});
  await expect(dialog.getByRole("button",{name:"Close menu"})).toBeFocused();
  await expect(dialog.getByRole("link",{name:"Home"})).toHaveAttribute("aria-current","page");
  const results=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  expect(results.violations.map(({id,nodes})=>[id,nodes.map(node=>node.target)])).toEqual([]);
});

