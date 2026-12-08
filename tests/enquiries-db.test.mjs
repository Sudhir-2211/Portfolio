import {after,before,test} from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {createEnquiryDb,withRole,ownerId,ownerEmail,strangerId,strangerEmail,sampleEnquiry} from "./support/enquiry-db.mjs";

let db;
before(async()=>{db=await createEnquiryDb();});
after(async()=>{await db.close();});

function submit(id,subject,details=sampleEnquiry) {
  return withRole(db,"service_role",{},async tx=>{
    const result=await tx.query("select public.submit_portfolio_enquiry($1,$2,$3) as result",[id,subject,details]);
    return result.rows[0].result;
  });
}
const admin=(run)=>withRole(db,"authenticated",{sub:ownerId,email:ownerEmail},run);
const outsider=(run)=>withRole(db,"authenticated",{sub:strangerId,email:strangerEmail},run);

test("migration stores one row per submission and restarts are safe to retry",async()=>{
  const id=randomUUID();
  assert.deepEqual(await submit(id,"a".repeat(64)),{id,created:true});
  assert.deepEqual(await submit(id,"a".repeat(64)),{id,created:false});
  assert.deepEqual(await submit(id,"a".repeat(64),{...sampleEnquiry,phone:"+919999999999"}),{conflict:true});
  const {rows}=await admin(tx=>tx.query("select client_name,phone,consent,status from public.enquiries where id=$1",[id]));
  assert.deepEqual(rows,[{client_name:sampleEnquiry.name,phone:sampleEnquiry.phone,consent:true,status:"new"}]);
});

test("rate limit is enforced in the database and rejects a sixth submission",async()=>{
  for(let count=0;count<5;count++) assert.equal((await submit(randomUUID(),"b".repeat(64))).created,true);
  assert.deepEqual(await submit(randomUUID(),"b".repeat(64)),{rate_limited:true});
});

test("public and nonmember roles cannot read, submit or mutate client data",async()=>{
  await assert.rejects(withRole(db,"anon",{},tx=>tx.query("select * from public.enquiries")),/permission denied/);
  const all=await outsider(tx=>tx.query("select * from public.enquiries"));
  assert.equal(all.rows.length,0);
  const wrongUid=await withRole(db,"authenticated",{sub:strangerId,email:ownerEmail},tx=>tx.query("select * from public.enquiries"));
  assert.equal(wrongUid.rows.length,0);
  const wrongEmail=await withRole(db,"authenticated",{sub:ownerId,email:strangerEmail},tx=>tx.query("select * from public.enquiries"));
  assert.equal(wrongEmail.rows.length,0);
  const changes=await outsider(tx=>tx.query("update public.enquiries set status='closed' returning id"));
  assert.equal(changes.rows.length,0);
  const deleted=await outsider(tx=>tx.query("delete from public.enquiries returning id"));
  assert.equal(deleted.rows.length,0);
  await assert.rejects(outsider(tx=>tx.query("select public.submit_portfolio_enquiry($1,$2,$3)",[randomUUID(),"c".repeat(64),sampleEnquiry])),/permission denied/);
});

test("administrator can update status and notes, search and delete",async()=>{
  const id=randomUUID();
  await submit(id,"c".repeat(64),{...sampleEnquiry,name:"Quinn Verification"});
  await admin(tx=>tx.query("update public.enquiries set status='ongoing', internal_notes=$1 where id=$2",["Private follow-up note",id]));
  await assert.rejects(admin(tx=>tx.query("update public.enquiries set email='different@example.test' where id=$1",[id])),/permission denied/);
  const {rows}=await admin(tx=>tx.query("select public.list_portfolio_enquiries($1,$2,0) as result",["quinn","ongoing"]));
  assert.equal(rows[0].result.items[0].id,id);
  assert.equal(rows[0].result.matched,1);
  assert.equal(rows[0].result.counts.ongoing,1);
  const {rows:deleted}=await admin(tx=>tx.query("delete from public.enquiries where id=$1 returning id",[id]));
  assert.equal(deleted[0].id,id);
});

test("the schema rejects unsafe phone values and missing consent",async()=>{
  await assert.rejects(submit(randomUUID(),"d".repeat(64),{...sampleEnquiry,phone:"123"}),/check constraint/);
  await assert.rejects(submit(randomUUID(),"d".repeat(64),{...sampleEnquiry,consent:false}),/check constraint/);
});

