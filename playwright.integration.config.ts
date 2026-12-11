import {defineConfig} from "@playwright/test";

const baseURL="http://127.0.0.1:3002";

export default defineConfig({
  testDir:"./tests",
  testMatch:"**/*.integration.ts",
  outputDir:"artifacts/test-integration",
  timeout:60_000,
  workers:1,
  use:{baseURL,browserName:"chromium",channel:"chrome",launchOptions:{args:["--no-proxy-server"]},trace:"retain-on-failure"},
  webServer:[
    {command:"node tests/support/test-services.mjs",url:"http://127.0.0.1:3003/health",reuseExistingServer:false,timeout:40_000},
    {
      command:"npm run start -- --hostname 127.0.0.1 --port 3002",
      url:baseURL,reuseExistingServer:false,timeout:45_000,
      env:{
        SUPABASE_URL:"http://127.0.0.1:3003",SUPABASE_PUBLISHABLE_KEY:"fixture-publishable-key",SUPABASE_SECRET_KEY:"fixture-service-key",
        CONTACT_CLIENT_IP_HEADER:"x-fixture-client-ip",RESEND_API_KEY:"fixture-notification-key",CONTACT_FROM:"SK.dev <portfolio@example.test>",
        SITE_URL:"https://portfolio.example.test",
        GA4_MEASUREMENT_ID:"G-FIXTUREABC",
        CRON_SECRET:"fixture-blog-cron-secret",
        NODE_OPTIONS:"--import ./tests/support/intercept-notifications.mjs",
      },
    },
  ],
});

