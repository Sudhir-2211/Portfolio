// Loaded only by the integration Playwright config. Never send a real email.
const originalFetch=globalThis.fetch;
globalThis.fetch=(input,options)=>{
  const url=typeof input==="string" ? input : input instanceof URL ? input.href : input.url;
  return originalFetch(url==="https://api.resend.com/emails" ? "http://127.0.0.1:3003/test/resend" : input,options);
};

