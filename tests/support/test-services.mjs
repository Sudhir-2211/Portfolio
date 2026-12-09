import {createServer} from "node:http";
import {randomUUID} from "node:crypto";
import {createEnquiryDb,ownerEmail,ownerId,strangerId,withRole} from "./enquiry-db.mjs";

const db=await createEnquiryDb();
const sessions=new Map();
const notifications=[];
const port=3003;
const blogColumns=new Set("id,slug,title,category,tags,status,scheduled_at,publication_at,updated_at,campaign_day,excerpt,content,featured_image,image_alt,author,canonical_url,primary_keyword,secondary_keywords,seo_title,meta_description,project_slugs,published_at,featured,reading_minutes".split(","));
const blogWritable=new Set("slug,title,category,tags,status,scheduled_at,excerpt,content,featured_image,image_alt,author,primary_keyword,secondary_keywords,seo_title,meta_description,project_slugs,published_at,featured".split(","));

function json(res,status,data) {
  res.writeHead(status,{"Content-Type":"application/json"});
  res.end(JSON.stringify(data));
}

async function body(req) {
  const chunks=[];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString());
}

function login(outsider) {
  const now=Math.floor(Date.now()/1000);
  const user={
    id:outsider ? strangerId : ownerId, email:ownerEmail,email_confirmed_at:new Date().toISOString(),
    created_at:new Date().toISOString(),aud:"authenticated",role:"authenticated",app_metadata:{provider:"email"},user_metadata:{},
  };
  const jwtPart=obj=>Buffer.from(JSON.stringify(obj)).toString("base64url");
  const access_token=[jwtPart({typ:"JWT",alg:"HS256"}),jwtPart({sub:user.id,email:user.email,role:"authenticated",exp:now+3600,iat:now}),randomUUID().replaceAll("-","")].join(".");
  sessions.set(access_token,user);
  return {access_token,refresh_token:randomUUID(),expires_in:3600,expires_at:now+3600,token_type:"bearer",user};
}

const server=createServer(async(req,res)=>{
  const url=new URL(req.url,`http://127.0.0.1:${port}`);
  const path=url.pathname;
  const token=req.headers.authorization?.replace(/^Bearer /i,"");
  const user=sessions.get(token);
  try {
    if (path==="/health") return json(res,200,{ok:true});
    if (path==="/test/blog-clock" && req.method==="POST") {
      const {id,due}=await body(req);
      const result=await db.query("update public.blog_posts set scheduled_at=$1 where id=$2 and status='scheduled' returning id",[due,id]);
      return json(res,result.rows.length ? 200 : 404,{ok:Boolean(result.rows.length)});
    }
    if (path==="/test/notifications") return json(res,200,notifications);
    if (path==="/test/resend" && req.method==="POST") {
      const envelope=await body(req);
      notifications.push(envelope);
      if (envelope.reply_to==="notification-failure@example.test") return json(res,502,{message:"Synthetic notification provider failure"});
      return json(res,200,{id:"test-notification-"+notifications.length});
    }
    if (path==="/auth/v1/token" && req.method==="POST") {
      const data=await body(req);
      if (data.email===ownerEmail && ["fixture-password","not-on-admin-list"].includes(data.password)) {
        return json(res,200,login(data.password==="not-on-admin-list"));
      }
      return json(res,400,{code:"invalid_credentials",message:"Invalid credentials"});
    }
    if (path==="/auth/v1/user") {
      return user ? json(res,200,user) : json(res,401,{code:"session_not_found",message:"Session revoked"});
    }
    if (path==="/auth/v1/logout" && req.method==="POST") {
      sessions.delete(token);
      res.writeHead(204);
      return res.end();
    }

    const role=token==="fixture-service-key" ? "service_role" : user ? "authenticated" : "anon";
    const claims=user ? {sub:user.id,email:user.email} : {};
    const run=operation=>withRole(db,role,claims,operation);
    if (path==="/rest/v1/rpc/portfolio_enquiries_ready") {
      const result=await run(tx=>tx.query("select public.portfolio_enquiries_ready() as ready"));
      return json(res,200,result.rows[0].ready);
    }
    if (path==="/rest/v1/rpc/submit_portfolio_enquiry") {
      const {p_id,p_rate_key,p_details}=await body(req);
      const result=await run(tx=>tx.query("select public.submit_portfolio_enquiry($1,$2,$3) as result",[p_id,p_rate_key,p_details]));
      return json(res,200,result.rows[0].result);
    }
    if (path==="/rest/v1/rpc/list_portfolio_enquiries") {
      const {p_query,p_status,p_offset}=await body(req);
      const result=await run(tx=>tx.query("select public.list_portfolio_enquiries($1,$2,$3) as result",[p_query,p_status,p_offset]));
      return json(res,200,result.rows[0].result);
    }
    if (path==="/rest/v1/rpc/blog_public_categories") {
      return json(res,200,(await run(tx=>tx.query("select * from public.blog_public_categories()"))).rows);
    }
    if (path==="/rest/v1/blog_posts" || path==="/rest/v1/public_blog_posts") {
      const table=path.endsWith("/public_blog_posts") ? "public_blog_posts" : "blog_posts";
      const selected=(url.searchParams.get("select") ?? "*").split(",");
      if (selected.some(field=>field!=="*" && !blogColumns.has(field))) throw Error("Unsupported field in fixture");
      const values=[];
      const arg=value=>`$${values.push(value)}`;
      const where=[];
      for (const field of ["id","slug","category","status","scheduled_at","updated_at","featured"]) {
        const filter=url.searchParams.get(field);
        if (!filter) continue;
        const [verb,...rest]=filter.split(".");
        const value=rest.join(".");
        if (verb==="in") where.push(`${field} in (${value.slice(1,-1).split(",").map(arg).join(",")})`);
        else {
          const comparison={eq:"=",neq:"<>",gt:">"}[verb];
          if (!comparison) throw Error("Unsupported comparison in fixture");
          where.push(`${field} ${comparison} ${arg(value)}`);
        }
      }
      const search=url.searchParams.get("search_document");
      if (search) where.push(`search_document @@ plainto_tsquery('simple',${arg(search.slice(search.indexOf(".")+1))})`);
      const clause=where.length ? ` where ${where.join(" and ")}` : "";
      const returning=` returning ${selected.join(",")}`;
      const objectResponse=req.headers.accept?.includes("application/vnd.pgrst.object+json");
      if (req.method==="GET") {
        const order=(url.searchParams.get("order") ?? "id.asc").split(",").map(rule=>{
          const [field,direction]=rule.split(".");
          if (!blogColumns.has(field) || !["asc","desc"].includes(direction)) throw Error("Unsupported sort in fixture");
          return `${field} ${direction}`;
        });
        const limit=Math.max(0,Number(url.searchParams.get("limit") ?? "500"));
        const offset=Math.max(0,Number(url.searchParams.get("offset") ?? "0"));
        const result=await run(async tx=>{
          const {rows}=await tx.query(`select ${selected.join(",")} from public.${table}${clause} order by ${order.join(",")} limit $${values.length+1} offset $${values.length+2}`,[...values,limit,offset]);
          const total=req.headers.prefer?.includes("count=exact")
            ? (await tx.query(`select count(*)::int as total from public.${table}${clause}`,values)).rows[0].total : "*";
          return {rows,total};
        });
        res.writeHead(200,{"Content-Type":"application/json","Content-Range":`${offset}-${offset+result.rows.length-1}/${result.total}`});
        return res.end(JSON.stringify(objectResponse ? (result.rows[0] ?? null) : result.rows));
      }
      if (table!=="blog_posts") return json(res,405,{message:"Public blog is read-only"});
      if (req.method==="DELETE") {
        const result=await run(tx=>tx.query(`delete from public.blog_posts${clause}${returning}`,values));
        return json(res,200,objectResponse ? (result.rows[0] ?? null) : result.rows);
      }
      const payload=await body(req);
      const columns=Object.keys(payload);
      if (!columns.length || columns.some(field=>!blogWritable.has(field))) throw Error("Unsupported mutation in fixture");
      const pairs=columns.map(field=>[field,arg(payload[field])]);
      const sql=req.method==="POST" ? `insert into public.blog_posts (${columns.join(",")}) values (${pairs.map(pair=>pair[1]).join(",")})`
        : `update public.blog_posts set ${pairs.map(pair=>pair.join("=")).join(",")}${clause}`;
      const result=await run(tx=>tx.query(sql+returning,values));
      return json(res,req.method==="POST" ? 201 : 200,objectResponse ? (result.rows[0] ?? null) : result.rows);
    }
    if (path==="/rest/v1/enquiry_administrators" && req.method==="GET") {
      const id=url.searchParams.get("user_id")?.slice(3);
      const result=await run(tx=>tx.query("select user_id from public.enquiry_administrators where user_id=$1",[id]));
      return json(res,200,result.rows);
    }
    if (path==="/rest/v1/enquiries") {
      const clause=url.searchParams.get("id");
      const id=clause?.slice(3);
      if (req.method==="GET" && clause?.startsWith("eq.")) {
        const result=await run(tx=>tx.query("select * from public.enquiries where id=$1",[id]));
        return json(res,200,result.rows);
      }
      if (req.method==="GET") {
        const cursor=clause?.startsWith("gt.") ? id : null;
        const result=await run(tx=>tx.query("select * from public.enquiries where $1::uuid is null or id>$1::uuid order by id limit 200",[cursor]));
        return json(res,200,result.rows);
      }
      if (req.method==="PATCH") {
        const fields=await body(req);
        const result=await run(tx=>tx.query("update public.enquiries set status=$1,internal_notes=$2 where id=$3 returning *",[fields.status,fields.internal_notes,id]));
        return json(res,200,result.rows);
      }
      if (req.method==="DELETE") {
        const result=await run(tx=>tx.query("delete from public.enquiries where id=$1 returning id",[id]));
        return json(res,200,result.rows);
      }
    }
    return json(res,404,{message:"Test service endpoint not found"});
  } catch (error) {
    return json(res,400,{code:error.code ?? "fixture_error",message:error.message});
  }
});
server.listen(port,"127.0.0.1");

