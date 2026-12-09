import type { ReactNode } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/shared";
import { PortfolioMotion } from "@/components/portfolio-motion";
import { FloatingWhatsApp } from "@/components/contact-links";
import {PortfolioAnalytics} from "@/components/portfolio-analytics";
import {siteUrl} from "@/config/site";

export default function PortfolioLayout({children}: {children:ReactNode}) {
  const configuredId = process.env.GA4_MEASUREMENT_ID?.trim();
  const googleId = siteUrl && configuredId && /^G-[A-Z0-9]{6,16}$/.test(configuredId) ? configuredId : undefined;
  const vercel = Boolean(siteUrl && process.env.VERCEL_WEB_ANALYTICS_ENABLED === "1");
  return <PortfolioMotion><a className="skip-link" href="#main-content">Skip to content</a><Header /><main id="main-content" tabIndex={-1}>{children}</main><Footer />
    {(googleId || vercel) && <PortfolioAnalytics googleId={googleId} vercel={vercel}/>}<FloatingWhatsApp /></PortfolioMotion>;
}

