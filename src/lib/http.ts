import { NextResponse } from "next/server";

export function privateJson(body: unknown, status = 200, headers?: HeadersInit) {
  const safeHeaders = new Headers(headers);
  safeHeaders.set("Cache-Control", "no-store");
  return NextResponse.json(body, {status, headers: safeHeaders});
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return request.headers.get("sec-fetch-site") !== "cross-site";
  const { protocol, host } = new URL(request.url);
  // Next can normalize the URL host to localhost even when Chrome visits 127.0.0.1.
  return origin === protocol + "//" + (request.headers.get("host") ?? host);
}

export async function readJson(request: Request, maxBytes = 16_384): Promise<
  {ok: true; value: unknown} | {ok: false; status: number; message: string}
> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json" || !request.body) {
    return {ok:false,status:415,message:"Send JSON from the form."};
  }
  try {
    const reader = request.body.getReader();
    const decoder = new TextDecoder();
    let size = 0;
    let raw = "";
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return {ok:false,status:413,message:"The request is too large."};
      }
      raw += decoder.decode(value,{stream:true});
    }
    return {ok:true,value:JSON.parse(raw + decoder.decode())};
  } catch {
    return {ok:false,status:400,message:"The request could not be read."};
  }
}

