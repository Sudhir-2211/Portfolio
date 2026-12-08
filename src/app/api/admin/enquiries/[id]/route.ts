import {requireAdmin} from "@/lib/admin";
import {isEnquiryStatus} from "@/lib/admin-types";
import {privateJson,readJson,sameOrigin} from "@/lib/http";

type Context={params:Promise<{id:string}>};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const dynamic="force-dynamic";

export async function GET(request:Request,{params}:Context) {
  const access=await requireAdmin(request);
  if (access.response) return access.response;
  const {id}=await params;
  if (!uuid.test(id)) return privateJson({message:"Enquiry not found."},404);
  const {data,error}=await access.client.from("enquiries").select("*").eq("id",id).maybeSingle();
  if (error) return privateJson({message:"Could not load the enquiry."},503);
  return data ? privateJson(data) : privateJson({message:"Enquiry not found."},404);
}

export async function PATCH(request:Request,{params}:Context) {
  if (!sameOrigin(request)) return privateJson({message:"Update enquiries from the admin page."},403);
  const access=await requireAdmin(request);
  if (access.response) return access.response;
  const {id}=await params;
  if (!uuid.test(id)) return privateJson({message:"Enquiry not found."},404);
  const body=await readJson(request,32_768);
  if (!body.ok) return privateJson({message:body.message},body.status);
  const values=body.value && typeof body.value==="object" ? body.value as Record<string,unknown> : {};
  if (!isEnquiryStatus(values.status) || typeof values.notes!=="string" || values.notes.length>5000 || values.notes.includes("\u0000")) {
    return privateJson({message:"Choose a status and use at most 5,000 characters for notes."},422);
  }
  const {data,error}=await access.client.from("enquiries").update({status:values.status,internal_notes:values.notes})
    .eq("id",id).select("*").maybeSingle();
  if (error) return privateJson({message:"Could not save the enquiry changes."},503);
  return data ? privateJson(data) : privateJson({message:"Enquiry not found."},404);
}

export async function DELETE(request:Request,{params}:Context) {
  if (!sameOrigin(request)) return privateJson({message:"Delete enquiries from the admin page."},403);
  const access=await requireAdmin(request);
  if (access.response) return access.response;
  const {id}=await params;
  if (!uuid.test(id)) return privateJson({message:"Enquiry not found."},404);
  const {data,error}=await access.client.from("enquiries").delete().eq("id",id).select("id").maybeSingle();
  if (error) return privateJson({message:"Could not delete the enquiry."},503);
  return data ? privateJson({deleted:true}) : privateJson({message:"Enquiry not found."},404);
}

