import {randomUUID} from "node:crypto";
import {notifyEnquiry,saveEnquiry} from "@/lib/contact-server";
import {validateEnquiry} from "@/lib/enquiry";
import {requesterKey} from "@/lib/admin";
import {privateJson,readJson,sameOrigin} from "@/lib/http";

const respond=(status:number,message:string)=>privateJson({message},status);
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const runtime="nodejs";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return respond(403,"Submit the form from the contact page.");
  const body=await readJson(request);
  if (!body.ok) return respond(body.status,body.message);

  const {values,errors}=validateEnquiry(body.value);
  if (values.website) return respond(400,"This enquiry could not be accepted.");
  if (Object.keys(errors).length) return privateJson({message:"Please check the highlighted fields.",errors},422);

  const incomingId=body.value && typeof body.value==="object" && "submissionId" in body.value
    ? body.value.submissionId : undefined;
  if (incomingId!==undefined && (typeof incomingId!=="string" || !uuid.test(incomingId))) {
    return respond(400,"The submission reference is invalid. Please reload and try again.");
  }
  const id=typeof incomingId==="string" ? incomingId.toLowerCase() : randomUUID();
  const submittedAt=new Date().toISOString();
  try {
    const result=await saveEnquiry(id,requesterKey(request),values);
    if (result.status==="limited") return privateJson({message:"Too many enquiries. Please wait a few minutes."},429,{"Retry-After":"600"});
    if (result.status==="conflict") return respond(409,"This reference is already in use. Please reload and try again.");
    if (result.status==="saved") {
      if (result.created) await notifyEnquiry(id,values,submittedAt);
      return privateJson({id,message:"Your enquiry has been saved. I’ll be in touch."},result.created ? 201 : 200);
    }
  } catch {
    // A database outage may leave the result unknown. A retry with the same ID is safe.
  }
  return respond(503,"I couldn’t confirm your enquiry was saved. Please retry or contact me directly.");
}

