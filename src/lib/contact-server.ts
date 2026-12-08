import "server-only";

import {site,siteUrl} from "@/config/site";
import type {Enquiry} from "./enquiry";
import {enquiryWriter} from "./supabase-server";

const indianSubmissionTime=new Intl.DateTimeFormat("en-IN",{
  timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"medium",hourCycle:"h23",
});

export async function contactAvailable() {
  const client=enquiryWriter();
  if (!client) return false;
  try {
    const {data,error}=await client.rpc("portfolio_enquiries_ready");
    return !error && data===true;
  } catch {
    return false;
  }
}

export async function saveEnquiry(id: string, key: string, values: Enquiry) {
  const writer=enquiryWriter();
  if (!writer) return {status:"unavailable"} as const;
  const {name,email,phone,company,projectType,budget,message,consent}=values;
  const {data,error}=await writer.rpc("submit_portfolio_enquiry",{
    p_id:id,p_rate_key:key,p_details:{name,email,phone,company,projectType,budget,message,consent},
  });
  if (error || !data) return {status:"unavailable"} as const;
  if (data.rate_limited) return {status:"limited"} as const;
  if (data.conflict) return {status:"conflict"} as const;
  if (data.id!==id || typeof data.created!=="boolean") return {status:"unavailable"} as const;
  return {status:"saved",created:data.created as boolean} as const;
}

export async function notifyEnquiry(id: string, values: Enquiry, submittedAt: string) {
  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_FROM) return;
  try {
    const adminLink=siteUrl ? new URL("/admin",siteUrl).href : undefined;
    const response=await fetch("https://api.resend.com/emails",{
      method:"POST",
      headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,"Content-Type":"application/json","Idempotency-Key":`portfolio-enquiry/${id}`},
      body:JSON.stringify({
        from:process.env.CONTACT_FROM,to:[site.email],reply_to:values.email,
        subject:`New portfolio enquiry — ${values.projectType}`,
        text:[
          `Enquiry ID: ${id}`, `Submitted at (IST): ${indianSubmissionTime.format(new Date(submittedAt))}`,
          `Name: ${values.name}`, `Email: ${values.email}`, `Phone: ${values.phone}`,
          `Company: ${values.company || "—"}`, `Project type: ${values.projectType}`,
          `Budget: ${values.budget || "—"}`, "Privacy consent: given", "",
          "Project requirements:", values.message,
          ...(adminLink ? ["", `Open the admin dashboard: ${adminLink}`] : []),
        ].join("\n"),
      }),
      signal:AbortSignal.timeout(6_000),
    });
    if (!response.ok) console.warn("Resend rejected a portfolio enquiry notification.",{id,status:response.status});
  } catch {
    console.warn("Could not send a portfolio enquiry notification.",{id});
  }
}

