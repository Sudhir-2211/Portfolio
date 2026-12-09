import "server-only";

import {createHash} from "node:crypto";
import {isIP} from "node:net";
import {site} from "@/config/site";
import {adminSession} from "./supabase-server";
import {privateJson} from "./http";

export function requesterKey(request: Request) {
  const header = process.env.CONTACT_CLIENT_IP_HEADER?.trim();
  const address = header ? request.headers.get(header)?.trim() : undefined;
  return createHash("sha256").update(address && isIP(address) ? address : "unattributed").digest("hex");
}

const loginAttempts = new Map<string,{count:number;until:number}>();

export function permitLogin(request: Request) {
  const now=Date.now();
  for (const [key,attempt] of loginAttempts) {
    if (attempt.until<=now) loginAttempts.delete(key);
  }
  const key=requesterKey(request);
  const attempt=loginAttempts.get(key);
  if ((attempt?.count ?? 0)>=8 || (!attempt && loginAttempts.size>=2000)) return false;
  loginAttempts.set(key,{count:(attempt?.count ?? 0)+1,until:attempt?.until ?? now+600_000});
  return true;
}

export function clearLoginAttempts(request: Request) {
  loginAttempts.delete(requesterKey(request));
}

export async function requireAdmin(request?: Request) {
  const session=await adminSession(request);
  if (!session) return {response:privateJson({message:"Admin sign-in is unavailable until Supabase is configured."},503)};
  if (!session.hadSession) return {response:privateJson({message:"Sign in to access the private workspace."},401)};
  const {data:{user},error}=await session.client.auth.getUser();
  if (error || !user) return {response:privateJson({message:"Sign in to access the private workspace."},401)};
  if (!user.email_confirmed_at || user.email?.toLowerCase()!==site.email) {
    session.clear();
    return {response:privateJson({message:"This account does not have administrator access."},403)};
  }
  const {data:membership,error:membershipError}=await session.client.from("enquiry_administrators")
    .select("user_id").eq("user_id",user.id).maybeSingle();
  if (membershipError) return {response:privateJson({message:"Could not verify administrator access."},503)};
  if (!membership) {
    session.clear();
    return {response:privateJson({message:"This account does not have administrator access."},403)};
  }
  return {client:session.client};
}

