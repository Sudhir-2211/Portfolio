import type { ReactNode } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/shared";
import { PortfolioMotion } from "@/components/portfolio-motion";
import { FloatingWhatsApp } from "@/components/contact-links";

export default function PortfolioLayout({children}: {children:ReactNode}) {
  return <PortfolioMotion><a className="skip-link" href="#main-content">Skip to content</a><Header /><main id="main-content" tabIndex={-1}>{children}</main><Footer /><FloatingWhatsApp /></PortfolioMotion>;
}

