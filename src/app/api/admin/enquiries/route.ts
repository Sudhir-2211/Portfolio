import {requireAdmin} from "@/lib/admin";
import {enquiryPageSize,isEnquiryStatus} from "@/lib/admin-types";
import {privateJson} from "@/lib/http";

export const dynamic="force-dynamic";

export async function GET(request:Request) {
  const access=await requireAdmin(request);
  if (access.response) return access.response;
  const query=new URL(request.url).searchParams;
  const status=query.get("status") || "";
  const page=Number(query.get("page") || 1);
  const search=(query.get("q") ?? "").trim();
  if ((status && !isEnquiryStatus(status)) || !Number.isSafeInteger(page) || page<1 || page>50_001 || search.length>100) {
    return privateJson({message:"The enquiry filters are invalid."},400);
  }
  const {data,error}=await access.client.rpc("list_portfolio_enquiries",{
    p_query:search,p_status:status,p_offset:(page-1)*enquiryPageSize,
  });
  return error ? privateJson({message:"Could not load enquiries."},503) : privateJson(data);
}

