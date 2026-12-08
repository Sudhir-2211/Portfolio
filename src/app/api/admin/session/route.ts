import {site} from "@/config/site";
import {adminSession} from "@/lib/supabase-server";
import {requireAdmin,permitLogin,clearLoginAttempts} from "@/lib/admin";
import {privateJson,readJson,sameOrigin} from "@/lib/http";

export const dynamic="force-dynamic";

export async function GET(request:Request) {
  const access=await requireAdmin(request);
  return access.response ?? privateJson({authenticated:true});
}

export async function POST(request:Request) {
  if (!sameOrigin(request)) return privateJson({message:"Sign in from the admin page."},403);
  const body=await readJson(request,2048);
  if (!body.ok) return privateJson({message:body.message},body.status);
  const session=await adminSession(request);
  if (!session) return privateJson({message:"Admin sign-in is unavailable until Supabase is configured."},503);
  if (!permitLogin(request)) return privateJson({message:"Too many sign-in attempts. Please wait a few minutes."},429,{"Retry-After":"600"});
  const fields=body.value && typeof body.value==="object" ? body.value as Record<string,unknown> : {};
  if (typeof fields.email!=="string" || fields.email.trim().toLowerCase()!==site.email ||
      typeof fields.password!=="string" || !fields.password || fields.password.length>256) {
    return privateJson({message:"Could not sign in with those credentials."},401);
  }
  const {data,error}=await session.client.auth.signInWithPassword({email:site.email,password:fields.password});
  if (error || !data.user) {
    const status=error?.status===429 ? 429 : error?.status && error.status>=500 ? 503 : 401;
    return privateJson({message:status===503 ? "Could not reach the sign-in service." : "Could not sign in with those credentials."},status);
  }
  const {user}=data;
  const {data:membership,error:membershipError}=await session.client.from("enquiry_administrators")
    .select("user_id").eq("user_id",user.id).maybeSingle();
  if (membershipError || !membership || !user.email_confirmed_at || user.email?.toLowerCase()!==site.email) {
    try {await session.client.auth.signOut({scope:"local"});}
    finally {session.clear();}
    return privateJson({message:membershipError ? "Could not verify administrator access." : "This account does not have administrator access."},membershipError ? 503 : 403);
  }
  clearLoginAttempts(request);
  return privateJson({authenticated:true});
}

export async function DELETE(request:Request) {
  if (!sameOrigin(request)) return privateJson({message:"Sign out from the admin page."},403);
  const session=await adminSession(request);
  if (!session) return privateJson({authenticated:false});
  try {
    await session.client.auth.signOut({scope:"local"});
  } catch {
    // Clearing the browser session still signs this browser out when the provider cannot be reached.
  } finally {
    session.clear();
  }
  return privateJson({authenticated:false});
}

