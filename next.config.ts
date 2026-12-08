import type { NextConfig } from "next";
const config: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    return ["/admin/:path*", "/api/admin/:path*"].map(source=>({source,headers:[
      {key:"Cache-Control",value:"no-store"},
      {key:"X-Robots-Tag",value:"noindex, nofollow"},
      {key:"Referrer-Policy",value:"no-referrer"},
      {key:"X-Frame-Options",value:"DENY"},
    ]}));
  },
};
export default config;
