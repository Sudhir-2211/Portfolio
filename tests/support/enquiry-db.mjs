import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";

export const ownerEmail="sudhirkumarjpml@gmail.com";
export const ownerId="f21eaed0-cc77-4b9b-b986-075fca9dc205";
export const strangerId="23814081-5cbd-4e46-88da-465d12abaed3";
export const strangerEmail="outsider@example.test";
export const sampleEnquiry={
  name:"Alex Sample",email:"alex@example.test",phone:"+919876543210",company:"Example Studio",
  projectType:"Business website",budget:"To be discussed",message:"I would like to discuss a responsive website for my small business.",consent:true,
};

export async function createEnquiryDb() {
  const db=new PGlite();
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.jwt() returns jsonb language sql stable as $$
      select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb;
    $$;
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(auth.jwt()->>'sub','')::uuid;
    $$;
    grant usage on schema auth to anon,authenticated,service_role;
  `);
  const migration=await readFile(new URL("../../supabase/migrations/20261208000100_portfolio_enquiries.sql",import.meta.url),"utf8");
  await db.exec(migration);
  const blogMigration=await readFile(new URL("../../supabase/migrations/20261209000100_portfolio_blog.sql",import.meta.url),"utf8");
  await db.exec(blogMigration);
  const jobsMigration=await readFile(new URL("../../supabase/migrations/20261211000100_blog_publication_jobs.sql",import.meta.url),"utf8");
  await db.exec(jobsMigration);
  await db.query("insert into auth.users (id) values ($1),($2)",[ownerId,strangerId]);
  await db.query("insert into public.enquiry_administrators (user_id) values ($1)",[ownerId]);
  return db;
}

export function withRole(db,role,claims,run) {
  if(!["anon","authenticated","service_role"].includes(role)) throw Error("Invalid test role");
  return db.transaction(async tx=>{
    await tx.exec("set local role "+role);
    await tx.query("select set_config('request.jwt.claims',$1,true)",[JSON.stringify(claims)]);
    return run(tx);
  });
}

