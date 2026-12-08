import Link from "next/link";
import {notFound} from "next/navigation";
import {ArrowLeft,ArrowUpRight} from "lucide-react";
import type {ReactNode} from "react";
import {sampleHref,sampleSites,type SampleSlug} from "@/data/samples";
import {DemoNav,MobileDentalAppointment} from "@/components/demo-nav";
import {DemoMotion} from "@/components/demo-motion";
import "./samples.css";

export default async function SampleLayout({children,params}: {children:ReactNode;params:Promise<{slug:string}>}) {
  const {slug:value}=await params;
  if(!Object.hasOwn(sampleSites,value)) notFound();
  const slug=value as SampleSlug;
  const site=sampleSites[slug];
  return <div className={`sample ${site.theme}`}>
    <a className="skip-link" href="#demo-main">Skip to content</a>
    <aside className="demo-utility" aria-label="Portfolio sample"><div className="demo-wrap"><Link href="/projects"><ArrowLeft size={14} aria-hidden="true"/> Return to portfolio</Link><span>Fictional concept / demo</span></div></aside>
    <DemoNav slug={slug}/>
    <DemoMotion theme={site.theme}>{children}</DemoMotion>
    {site.theme==="dental" && <MobileDentalAppointment/>}
    <footer className="demo-footer"><div className="demo-wrap">
      <div><Link className="demo-footer-brand" href={sampleHref(slug)}>{site.name}</Link><p>A fictional {site.category.toLowerCase()} website by Sudhir Kumar J.</p></div>
      <nav aria-label={site.name+" footer navigation"}>{site.nav.map(([name,to])=><Link key={to} href={sampleHref(slug,to)}>{name}</Link>)}</nav>
      <Link className="demo-footer-back" href="/projects">Portfolio <ArrowUpRight size={15} aria-hidden="true"/></Link>
    </div></footer>
  </div>;
}

