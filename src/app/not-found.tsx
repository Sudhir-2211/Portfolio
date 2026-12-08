import { Header } from "@/components/header";
import { Action, Footer, SectionLabel } from "@/components/shared";

export default function NotFound() {
  return <div className="portfolio"><a className="skip-link" href="#main-content">Skip to content</a><Header /><main id="main-content" tabIndex={-1} className="subhero"><div className="wrap"><SectionLabel>404</SectionLabel><h1>Page not found<span>.</span></h1><p>The page may have moved. You can get back to the portfolio from here.</p><Action href="/">Back to home</Action></div></main><Footer /></div>;
}

