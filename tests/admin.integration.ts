import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {randomUUID} from "node:crypto";

const enquiry={name:"Alex Sample",email:"alex@example.test",phone:"+919876543210",company:"=EXAMPLE()",
  projectType:"Business website",budget:"To be discussed",message:"I would like a website for an example business.",consent:true};
const ownerEmail="sudhirkumarjpml@gmail.com";

test("valid enquiries save, retry once, and remain saved if notification delivery fails",async ({page,request})=>{
  await page.goto("/contact");
  await expect(page.getByText(/Online enquiries are currently unavailable/)).toHaveCount(0);
  await page.getByLabel("Full name").fill(enquiry.name);
  await page.getByLabel("Email",{exact:true}).fill(enquiry.email);
  await page.getByLabel("Phone with country code").fill("+91 98765 43210");
  await page.getByLabel("Company").fill(enquiry.company);
  await page.getByLabel("Project type").selectOption(enquiry.projectType);
  await page.getByLabel("Budget range").selectOption(enquiry.budget);
  await page.getByLabel("Project details").fill(enquiry.message);
  await page.getByRole("checkbox").check();
  await page.getByRole("button",{name:"Send enquiry"}).click();
  await expect(page.getByText(/Your enquiry has been saved/)).toBeVisible();

  const submissionId=randomUUID();
  const first=await request.post("/api/contact",{data:{...enquiry,submissionId,name:"Notification Failure",email:"notification-failure@example.test"}});
  expect(first.status()).toBe(201);
  expect((await first.json()).id).toBe(submissionId);
  const retry=await request.post("/api/contact",{data:{...enquiry,submissionId,name:"Notification Failure",email:"notification-failure@example.test"}});
  expect(retry.status()).toBe(200);
  const notifications=await (await request.get("http://127.0.0.1:3003/test/notifications")).json();
  expect(notifications).toHaveLength(2);
  expect(notifications[0]).toMatchObject({to:[ownerEmail],reply_to:enquiry.email});
  expect(notifications[0].text).toMatch(/Submitted at \(IST\): \d{1,2} \w{3} \d{4}, \d{2}:\d{2}:\d{2}/);
  for (const detail of [enquiry.name,enquiry.email,enquiry.phone,enquiry.company,enquiry.projectType,enquiry.budget,enquiry.message]) {
    expect(notifications[0].text).toContain(detail);
  }
  expect(notifications[0].text).toContain("Privacy consent: given");
  expect(notifications[0].text).toContain("https://portfolio.example.test/admin");

  expect((await request.get("/api/admin/enquiries")).status()).toBe(401);
  expect((await request.get("/api/admin/enquiries/"+submissionId)).status()).toBe(401);
  expect((await request.patch("/api/admin/enquiries/"+submissionId,{data:{status:"closed",notes:"No"}})).status()).toBe(401);
  expect((await request.get("/api/admin/enquiries/export")).status()).toBe(401);
});

test("unlisted accounts cannot access admin; owner can authenticate, export and manage enquiries",async ({page,request})=>{
  const blocked=await request.post("/api/admin/session",{data:{email:ownerEmail,password:"not-on-admin-list"}});
  expect(blocked.status()).toBe(403);
  expect((await request.get("/api/admin/enquiries")).status()).toBe(401);
  const invalid=await request.post("/api/admin/session",{data:{email:ownerEmail,password:"invalid"}});
  expect(invalid.status()).toBe(401);

  await page.goto("/admin");
  await expect(page.getByRole("heading",{name:"Admin sign-in"})).toBeVisible();
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content",/noindex/);
  await page.getByLabel("Password",{exact:true}).fill("fixture-password");
  await page.getByRole("button",{name:"Sign in"}).click();
  await expect(page.getByRole("heading",{name:"Project enquiries"})).toBeVisible();
  const sessionCookies=(await page.context().cookies()).filter(cookie=>cookie.name.startsWith("sk-dev-admin-session"));
  expect(sessionCookies.length).toBeGreaterThan(0);
  expect(sessionCookies.every(cookie=>cookie.httpOnly && cookie.sameSite==="Lax")).toBe(true);
  const seed=await page.request.post("/api/contact",{data:enquiry});
  expect(seed.status()).toBe(201);
  await page.getByLabel("Search enquiries").fill("alex@example.test");
  await page.getByRole("button",{name:"Search",exact:true}).click();
  await page.getByRole("button",{name:/Alex Sample/}).first().click();
  await expect(page.getByText(enquiry.message,{exact:true})).toBeVisible();
  await expect(page.getByRole("link",{name:"Reply on WhatsApp"})).toHaveAttribute("href","https://wa.me/919876543210");
  await expect(page.getByRole("link",{name:"Reply by email"})).toHaveAttribute("href",/^mailto:alex@example\.test/);
  await page.getByLabel("Enquiry status").selectOption("ongoing");
  await page.getByLabel("Private notes").fill("Arrange an introductory call.");
  await page.getByRole("button",{name:"Save changes"}).click();
  await expect(page.getByText("Enquiry updated.",{exact:true})).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading",{name:"Project enquiries"})).toBeVisible();
  await page.getByLabel("Filter by status").selectOption("ongoing");
  await page.getByRole("button",{name:"Search",exact:true}).click();
  await expect(page.getByText("1 matching enquiry",{exact:true})).toBeVisible();
  await page.getByRole("button",{name:/Alex Sample/}).click();
  await expect(page.getByLabel("Enquiry status")).toHaveValue("ongoing");
  await expect(page.getByLabel("Private notes")).toHaveValue("Arrange an introductory call.");
  const report=await page.request.get("/api/admin/enquiries/export");
  expect(report.status()).toBe(200);
  expect(report.headers()["content-type"]).toContain("text/csv");
  expect(report.headers()["cache-control"]).toBe("no-store");
  const csv=await report.text();
  expect(csv).toContain("Arrange an introductory call.");
  expect(csv).toContain("'=EXAMPLE()");

  const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  expect(axe.violations.map(item=>item.id)).toEqual([]);
  for(const width of [390,820,1440]){
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({path:"artifacts/contact-admin-"+width+".jpg",fullPage:true,caret:"initial"});
  }

  page.once("dialog",dialog=>dialog.dismiss());
  await page.getByRole("button",{name:"Delete enquiry"}).click();
  await expect(page.getByRole("button",{name:"Save changes"})).toBeVisible();
  page.once("dialog",dialog=>dialog.accept());
  await page.getByRole("button",{name:"Delete enquiry"}).click();
  await expect(page.getByText("Enquiry deleted.",{exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Sign out"}).click();
  await expect(page.getByRole("heading",{name:"Admin sign-in"})).toBeVisible();
  expect((await page.request.get("/api/admin/enquiries")).status()).toBe(401);
});

test("request validation and database-backed rate limiting fail closed",async ({request})=>{
  expect((await request.post("/api/contact",{data:{...enquiry,phone:"123"}})).status()).toBe(422);
  expect((await request.post("/api/contact",{data:{...enquiry,website:"bot"}})).status()).toBe(400);
  expect((await request.post("/api/contact",{data:enquiry,headers:{origin:"https://another.example.test"}})).status()).toBe(403);
  const headers={"x-fixture-client-ip":"192.0.2.88"};
  for(let attempt=0;attempt<5;attempt++) expect((await request.post("/api/contact",{data:enquiry,headers})).status()).toBe(201);
  expect((await request.post("/api/contact",{data:enquiry,headers})).status()).toBe(429);
});

