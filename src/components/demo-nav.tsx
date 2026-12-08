"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, BookOpen, Menu, Plus, X } from "lucide-react";
import {useRef} from "react";
import { sampleHref, sampleSites, type SampleSlug } from "@/data/samples";

export function DemoNav({slug}: {slug:SampleSlug}) {
  const path=usePathname();
  const site=sampleSites[slug];
  const navigation=useRef<HTMLDetailsElement>(null);
  const toggle=useRef<HTMLElement>(null);
  const mark=site.theme === "dental" ? <Plus size={21} aria-hidden="true"/> : site.theme === "school" ? <BookOpen size={18} aria-hidden="true"/> : <span aria-hidden="true" className="estate-mark">S</span>;
  const navLinks = () => site.nav.map(([label,to])=>{
    const href=sampleHref(slug,to);
    return <Link key={to} href={href} aria-current={path===href ? "page" : undefined}
      className={path===href || path.startsWith(href+"/") ? "demo-active" : undefined}
      onClick={()=>{if(navigation.current) navigation.current.open=false;}}>{label}</Link>;
  });
  return <header className="demo-header"><div className="demo-wrap demo-header-inner">
    <Link className="demo-brand" href={sampleHref(slug)} onClick={()=>{if(navigation.current) navigation.current.open=false;}}>{mark}{site.name}</Link>
    <nav className="demo-desktop-nav" aria-label={site.name+" navigation"}>{navLinks()}</nav>
    <Link className="demo-button demo-header-action" href={sampleHref(slug,site.action[1])} onClick={()=>{if(navigation.current) navigation.current.open=false;}}>{site.action[0]}<ArrowUpRight size={16} aria-hidden="true"/></Link>
    <details className="demo-mobile-nav" ref={navigation} onKeyDown={event=>{
      if(event.key==="Escape" && navigation.current?.open) {navigation.current.open=false;toggle.current?.focus();}
    }}>
      <summary ref={toggle}><span>Menu</span><Menu className="demo-open-icon" size={21} aria-hidden="true"/><X className="demo-close-icon" size={21} aria-hidden="true"/></summary>
      <nav aria-label={site.name+" mobile navigation"}>{navLinks()}<Link href={sampleHref(slug,site.action[1])} onClick={()=>{if(navigation.current) navigation.current.open=false;}}>{site.action[0]}</Link></nav>
    </details>
  </div></header>;
}

export function MobileDentalAppointment() {
  const path=usePathname();
  const href=sampleHref("daylight-dental","appointments");
  if(path===href) return null;
  return <Link className="dental-mobile-book" href={href}>Book a visit <ArrowUpRight size={17} aria-hidden="true"/></Link>;
}

