import "server-only";

import {createServerClient} from "@supabase/ssr";
import {createClient} from "@supabase/supabase-js";
import {cookies} from "next/headers";

const adminCookie = "sk-dev-admin-session";
const boundedFetch: typeof fetch = (input, init) => {
  const timeout = AbortSignal.timeout(5_000);
  const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
  return fetch(input,{...init,cache:"no-store",signal});
};

function supabaseUrl() {
  try {
    const url = new URL(process.env.SUPABASE_URL ?? "");
    const isLoopback = ["localhost","127.0.0.1","[::1]"].includes(url.hostname);
    if (url.protocol !== "https:" && !(isLoopback && url.protocol === "http:")) return;
    if (url.username || url.password || url.search || url.hash) return;
    return url.origin;
  } catch {
    return;
  }
}

export function enquiryWriter() {
  const url = supabaseUrl();
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return;
  return createClient(url,key,{
    auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false},
    global:{fetch:boundedFetch},
  });
}

export function publicReader() {
  const url = supabaseUrl();
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return;
  return createClient(url, key, {
    auth: {autoRefreshToken: false, persistSession: false, detectSessionInUrl: false},
    global: {fetch: boundedFetch},
  });
}

export async function adminSession(request?: Request) {
  const url = supabaseUrl();
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return;
  const requestUrl = request && new URL(request.url);
  const isLoopback = requestUrl && ["localhost","127.0.0.1","[::1]"].includes(requestUrl.hostname);
  const secure = requestUrl?.protocol === "https:" || !isLoopback;
  const jar = await cookies();
  const options = {path:"/",httpOnly:true,secure,sameSite:"lax" as const};
  const client = createServerClient(url,key,{
    cookieOptions:{name:adminCookie,...options},
    global:{fetch:boundedFetch},
    cookies:{
      getAll:()=>jar.getAll(),
      setAll:entries=>{ if (request) entries.forEach(({name,value,options:entryOptions})=>jar.set(name,value,{...entryOptions,...options})); },
    },
  });
  return {
    client,
    hadSession:jar.getAll().some(({name})=>name===adminCookie || name.startsWith(adminCookie+".")),
    clear:()=>{
      if (!request) return;
      for (const {name} of jar.getAll()) {
        if (name===adminCookie || name.startsWith(adminCookie+".")) {
          jar.set(name,"",{...options,maxAge:0});
        }
      }
    },
  };
}

