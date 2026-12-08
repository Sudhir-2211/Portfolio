import {requireAdmin} from "@/lib/admin";
import {privateJson} from "@/lib/http";

export const dynamic="force-dynamic";

const columns=[
  ["id","Enquiry ID"],["submitted_at","Submitted at (UTC)"],["status","Status"],["client_name","Client name"],
  ["email","Email"],["phone","Phone"],["company","Company"],["project_type","Project type"],["budget","Budget"],
  ["project_description","Project description"],["consent","Consent"],["internal_notes","Internal notes"],
] as const;

function cell(value: unknown) {
  const text=String(value ?? "");
  const safe=/^[\t\r\n]/.test(text) || /^[\s\uFEFF]*[=+\-@]/.test(text) ? "'"+text : text;
  return '"'+safe.replace(/"/g,'""')+'"';
}

export async function GET(request:Request) {
  const access=await requireAdmin(request);
  if (access.response) return access.response;
  const lines=[columns.map(([,label])=>cell(label)).join(",")];
  let cursor="";
  for (;;) {
    let query=access.client.from("enquiries").select("*").order("id",{ascending:true}).limit(200);
    if (cursor) query=query.gt("id",cursor);
    const {data,error}=await query;
    if (error || !data) return privateJson({message:"Could not export enquiries."},503);
    for (const row of data) lines.push(columns.map(([key])=>cell(row[key])).join(","));
    if (data.length<200) break;
    cursor=data.at(-1)!.id;
  }
  return new Response("\uFEFF"+lines.join("\r\n")+"\r\n",{headers:{
    "Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="sk-dev-enquiries.csv"',
    "Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow",
  }});
}

