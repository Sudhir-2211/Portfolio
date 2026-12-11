import type { NextConfig } from "next";
const config: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    const privateRoutes = ["/admin/:path*", "/api/admin/:path*", "/api/cron/:path*"].map(source=>({source,headers:[
      {key:"Cache-Control",value:"no-store"},
      {key:"X-Robots-Tag",value:"noindex, nofollow"},
      {key:"Referrer-Policy",value:"no-referrer"},
      {key:"X-Frame-Options",value:"DENY"},
    ]}));
    const uncached = ["/blog/:path*", "/sitemap.xml"].map(source => ({source, headers: [
      {key: "Cache-Control", value: "no-store, max-age=0"},
      {key: "Vercel-CDN-Cache-Control", value: "no-store"},
    ]}));
    return [...privateRoutes, ...uncached];
  },
};
export default config;
