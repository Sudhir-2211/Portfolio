"use client";

import {Analytics, type BeforeSend} from "@vercel/analytics/next";
import {usePathname} from "next/navigation";
import Script from "next/script";
import {useEffect, useRef, useState} from "react";

type AnalyticsEvent = "contact_cta_click" | "whatsapp_cta_click" | "enquiry_submitted" | "article_engaged";
type GoogleWindow = Window & {dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void} & Record<`ga-disable-${string}`, boolean>;
const consentKey = "sk-dev-analytics-consent";

export function recordEnquirySuccess() {
  window.dispatchEvent(new Event("sk:enquiry-submitted"));
}

const safePath = (path: string) => /^\/(?:|contact|projects(?:\/[a-z0-9-]+)?|blog(?:\/[a-z0-9-]+)?)$/.test(path);

export function PortfolioAnalytics({googleId, vercel}: {googleId?: string; vercel: boolean}) {
  const path = usePathname();
  const [consent, setConsent] = useState<"unset" | "yes" | "no">("unset");
  const [ready, setReady] = useState(false);
  const [preferences, setPreferences] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const active = useRef(false);
  const pageViewed = useRef("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const stored = localStorage.getItem(consentKey);
        if (stored === "yes" || stored === "no") setConsent(stored);
      } catch { /* Preferences remain available for the current visit. */ }
      setLoaded(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    active.current = consent === "yes";
    if (!googleId) return;
    const browser = window as unknown as GoogleWindow;
    browser[`ga-disable-${googleId}`] = consent !== "yes";
    if (consent === "yes" && !browser.gtag) {
      browser.dataLayer ??= [];
      // The Google tag consumes the same Arguments object as its standard snippet.
      // eslint-disable-next-line prefer-rest-params
      browser.gtag = function () {browser.dataLayer?.push(arguments);};
      browser.gtag("js", new Date());
      browser.gtag("config", googleId, {send_page_view: false, allow_google_signals: false,
        allow_ad_personalization_signals: false, page_location: location.origin + location.pathname, page_referrer: ""});
    }
    if (consent !== "yes") pageViewed.current = "";
  }, [consent, googleId]);

  useEffect(() => {
    if (!googleId || consent !== "yes" || !ready || !safePath(path)) return;
    const browser = window as unknown as GoogleWindow;
    const context = {page_location: location.origin + path, page_referrer: "", page_title: document.title};
    const send = (name: AnalyticsEvent) => browser.gtag?.("event", name, context);
    if (pageViewed.current !== path) {
      pageViewed.current = path;
      browser.gtag?.("event", "page_view", context);
    }
    function click(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link) return;
      const tracked = link.dataset.analyticsEvent;
      if (tracked === "whatsapp_cta_click" || link.hostname === "wa.me") send("whatsapp_cta_click");
      else if (tracked === "contact_cta_click" || (link.origin === location.origin && link.pathname === "/contact")) send("contact_cta_click");
    }
    const submit = () => send("enquiry_submitted");
    document.addEventListener("click", click, true);
    window.addEventListener("sk:enquiry-submitted", submit);
    const article = document.querySelector("[data-blog-article] .blog-prose");
    let visibleSeconds = 0;
    const timer = article ? window.setInterval(() => {
      if (document.hidden) return;
      visibleSeconds++;
      const rect = article.getBoundingClientRect();
      if (visibleSeconds >= 30 && rect.top + rect.height / 2 <= window.innerHeight) {
        send("article_engaged");
        window.clearInterval(timer);
      }
    }, 1000) : undefined;
    return () => {
      document.removeEventListener("click", click, true);
      window.removeEventListener("sk:enquiry-submitted", submit);
      window.clearInterval(timer);
    };
  }, [path, consent, googleId, ready]);

  const scrub: BeforeSend = event => {
    const url = new URL(event.url, location.origin);
    return active.current && url.origin === location.origin && safePath(url.pathname)
      ? {...event, url: location.origin + url.pathname} : null;
  };

  function choose(value: "yes" | "no") {
    active.current = value === "yes";
    if (googleId) (window as unknown as GoogleWindow)[`ga-disable-${googleId}`] = value === "no";
    try {localStorage.setItem(consentKey, value);} catch { /* Keep the current visit setting. */ }
    setConsent(value);
    setPreferences(false);
  }

  if (!safePath(path)) return null;
  return <>
    {vercel && consent === "yes" && <Analytics beforeSend={scrub}/>}
    {googleId && consent === "yes" && <Script id="sk-ga4" src={`https://www.googletagmanager.com/gtag/js?id=${googleId}`} onReady={() => setReady(true)}/>}
    {loaded && <div className="analytics-preferences" aria-label="Analytics preferences">
      {preferences || consent === "unset" ? <><p>Allow anonymous usage measurement for this portfolio?</p>
        <button type="button" onClick={() => choose("yes")}>Allow analytics</button>
        <button type="button" onClick={() => choose("no")}>Decline analytics</button></>
        : <button type="button" onClick={() => setPreferences(true)}>Analytics preferences</button>}
    </div>}
  </>;
}
