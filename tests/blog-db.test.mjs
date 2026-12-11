import assert from "node:assert/strict";
import {test} from "node:test";
import {createEnquiryDb, ownerEmail, ownerId, strangerEmail, strangerId, withRole} from "./support/enquiry-db.mjs";
import {readEditorial, validateEditorial} from "../scripts/blog-calendar.mjs";

const owner = {email: ownerEmail, sub: ownerId};
const stranger = {email: strangerEmail, sub: strangerId};
const post = slug => ({slug, title: slug, excerpt: "Example excerpt", content: "Example body",
  featured_image: "/images/portfolio-social.jpg", image_alt: "SK.dev logo", category: "Test",
  tags: [], author: "Sudhir Kumar J", primary_keyword: "example", secondary_keywords: [],
  seo_title: slug, meta_description: "Example description", project_slugs: []});

function insert(tx, slug, status = "draft", scheduledAt = null, publishedAt = null) {
  const fields = {...post(slug), status, scheduled_at: scheduledAt, published_at: publishedAt};
  return tx.query(`insert into public.blog_posts (${Object.keys(fields).join(",")})
    values (${Object.keys(fields).map((_, index) => `$${index + 1}`).join(",")}) returning id`, Object.values(fields));
}

test("the table and public view agree on visibility before and after a scheduled boundary", async () => {
  const db = await createEnquiryDb();
  try {
    await withRole(db, "authenticated", owner, async tx => {
      await insert(tx, "visible", "published", null, new Date(Date.now() - 60000));
      await insert(tx, "due", "scheduled", new Date(Date.now() - 60000));
      await insert(tx, "future", "scheduled", new Date(Date.now() + 60000));
      await insert(tx, "draft");
      await insert(tx, "archived", "archived", null, new Date(Date.now() - 60000));
      assert.equal((await tx.query("select count(*)::int as count from public.blog_posts")).rows[0].count, 5);
    });
    for (const [role, claims] of [["anon", {}], ["authenticated", stranger]]) {
      await withRole(db, role, claims, async tx => {
        assert.deepEqual((await tx.query("select slug from public.blog_posts order by slug")).rows, [{slug: "due"}, {slug: "visible"}]);
        assert.deepEqual((await tx.query("select slug from public.public_blog_posts order by slug")).rows, [{slug: "due"}, {slug: "visible"}]);
        assert.deepEqual((await tx.query("select * from public.blog_public_categories()")).rows, [{category: "Test"}]);
      });
    }
    const boundary = await db.query("select public.blog_is_public(statement_timestamp()) as due, public.blog_is_public(statement_timestamp() + interval '1 millisecond') as future");
    assert.deepEqual(boundary.rows[0], {due: true, future: false});
    await withRole(db, "authenticated", owner, tx => tx.exec("update public.blog_posts set scheduled_at = statement_timestamp() - interval '1 second' where slug = 'future'"));
    await withRole(db, "anon", {}, async tx => {
      assert.deepEqual((await tx.query("select slug from public.public_blog_posts where slug='future'")).rows, [{slug: "future"}]);
    });
  } finally {await db.close();}
});

test("only the existing administrator can create, edit and delete posts", async () => {
  const db = await createEnquiryDb();
  try {
    await withRole(db, "authenticated", owner, tx => insert(tx, "published", "published", null, new Date(Date.now() - 60_000)));
    await assert.rejects(withRole(db, "anon", {}, tx => insert(tx, "anon-post")), {code: "42501"});
    await assert.rejects(withRole(db, "authenticated", stranger, tx => insert(tx, "ordinary-post")), {code: "42501"});
    await assert.rejects(withRole(db, "authenticated", stranger, tx => tx.query("select public.install_blog_calendar(now(), '[]')")), {code: "42501"});
    await withRole(db, "authenticated", stranger, async tx => {
      assert.equal((await tx.query("update public.blog_posts set title = 'Changed' where slug = 'published'")).affectedRows, 0);
      assert.equal((await tx.query("delete from public.blog_posts where slug = 'published'")).affectedRows, 0);
    });
    await withRole(db, "authenticated", owner, async tx => {
      assert.equal((await tx.query("update public.blog_posts set title = 'Revised' where slug = 'published'")).affectedRows, 1);
      assert.equal((await tx.query("delete from public.blog_posts where slug = 'published'")).affectedRows, 1);
    });
  } finally {await db.close();}
});

test("activation uses the next IST date and reruns preserve edited posts", async () => {
  const db = await createEnquiryDb();
  try {
    const editorial = await readEditorial();
    await validateEditorial(editorial);
    const posts = JSON.stringify(editorial.map(entry => entry.article));
    const activate = () => withRole(db, "service_role", {}, tx => tx.query("select public.install_blog_calendar(statement_timestamp(), $1) as result", [posts]));
    const {first_publication_at: first, last_publication_at: last, installed, current_campaign_posts: count} = (await activate()).rows[0].result;
    assert.equal(installed, true);
    assert.equal(count, 30);
    assert.equal(Date.parse(last) - Date.parse(first), 29 * 86400_000);
    const days = await db.query(`select campaign_day, extract(hour from scheduled_at at time zone 'Asia/Kolkata')::int as hour,
      (scheduled_at at time zone 'Asia/Kolkata')::date - (statement_timestamp() at time zone 'Asia/Kolkata')::date as day
      from public.blog_posts order by campaign_day`);
    assert.deepEqual(days.rows, Array.from({length: 30}, (_, index) => ({campaign_day: index + 1, hour: 9, day: index + 1})));
    await withRole(db, "authenticated", owner, tx => tx.exec("update public.blog_posts set title='Owner edit', status='draft' where campaign_day=1"));
    assert.equal((await activate()).rows[0].result.installed, false);
    assert.deepEqual((await db.query("select title,status from public.blog_posts where campaign_day=1")).rows[0], {title: "Owner edit", status: "draft"});
    await withRole(db, "anon", {}, async tx => assert.equal((await tx.query("select count(*)::int as count from public.public_blog_posts")).rows[0].count, 0));
  } finally {await db.close();}
});

test("activation aborts every write on a slug collision", async () => {
  const db = await createEnquiryDb();
  try {
    const posts = JSON.stringify(Array.from({length: 30}, (_, index) => post(`editorial-${index + 1}`)));
    await insert(db, "editorial-30");
    await assert.rejects(withRole(db, "service_role", {}, tx => tx.query("select public.install_blog_calendar(now(), $1)", [posts])), {code: "23505"});
    assert.equal((await db.query("select count(*)::int as count from public.blog_campaign_activation")).rows[0].count, 0);
    assert.equal((await db.query("select count(*)::int as count from public.blog_posts")).rows[0].count, 1);
  } finally {await db.close();}
});

test("the production job promotes overdue rows once and recovers interrupted work", async () => {
  const db = await createEnquiryDb();
  try {
    const due = new Date(Date.now() - 60_000);
    const first = (await insert(db, "missed", "scheduled", due)).rows[0].id;
    await insert(db, "still-private", "scheduled", new Date(Date.now() + 86_400_000));
    await insert(db, "draft-clock", "draft", due);
    const job = (sql, args) => withRole(db, "service_role", {}, async tx => (await tx.query(sql, args)).rows[0].value);
    const begin = source => job("select public.begin_blog_publication($1) as value", [source]);
    const finish = (id, error) => job("select public.finish_blog_publication($1,$2) as value", [id, error]);
    await assert.rejects(withRole(db, "anon", {}, tx => tx.exec("select public.begin_blog_publication('daily')")), {code:"42501"});
    const scheduled = await begin("daily");
    assert.equal(scheduled.published_count, 1);
    assert.equal(scheduled.pending[0].id, first);
    assert.equal(Date.parse(scheduled.pending[0].published_at), +due);
    assert.equal((await begin("recovery")).busy, true);
    await db.query("update public.blog_publication_runs set started_at=now()-interval '3 minutes' where id=$1", [scheduled.run_id]);
    const recovery = await begin("recovery");
    assert.equal(recovery.published_count, 0);
    assert.equal(recovery.pending[0].id, first);
    assert.equal(await finish(recovery.run_id,"Resend timed out"), scheduled.run_id);
    const retry = await begin("recovery");
    await job("select public.record_blog_publication_alert($1) as value", [scheduled.run_id]);
    assert.equal(await finish(retry.run_id,"Resend timed out"), null);
    const delivered = await begin("recovery");
    assert.equal(await job("select public.record_blog_publication_notice($1,$2,$3,null) as value", [delivered.run_id, first,"fixture-email-id"]), true);
    assert.equal(await finish(delivered.run_id, null), null);
    const duplicate = await begin("recovery");
    assert.equal(duplicate.published_count, 0);
    assert.deepEqual(duplicate.pending, []);
    assert.equal((await db.query("select count(*)::int as count from public.blog_publication_notices")).rows[0].count, 1);
    assert.deepEqual((await db.query("select slug from public.blog_posts where status='published'")).rows, [{slug:"missed"}]);
    await assert.rejects(withRole(db,"anon",{},tx=>tx.exec("select * from public.blog_publication_runs")),{code:"42501"});
    assert.equal((await withRole(db,"authenticated",stranger,tx=>tx.query("select id from public.blog_publication_runs"))).rows.length,0);
  } finally {await db.close();}
});
