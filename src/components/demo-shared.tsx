import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronRight, Plus } from "lucide-react";
import type {ReactNode} from "react";
import { sampleHref, type SampleSlug, type Photo } from "@/data/samples";

export function DemoLink({slug,to,children,outline=false}: {slug:SampleSlug;to:string;children:ReactNode;outline?:boolean}) {
  return <Link className={`demo-button${outline ? " demo-outline" : ""}`} href={sampleHref(slug,to)}>{children}<ArrowUpRight size={17} aria-hidden="true"/></Link>;
}

export function DemoPhoto({image,priority=false,className=""}: {image:Photo;priority?:boolean;className?:string}) {
  return <div className={`demo-photo ${className}`} data-demo-mask>
    <Image {...image} alt={image.alt} fill unoptimized preload={priority}/>
  </div>;
}

export function DemoHeading({label,title,copy}: {label:string;title:string;copy?:string}) {
  return <div className="demo-section-heading"><div><p className="demo-kicker">{label}</p><h2 data-demo-lift>{title}</h2></div>{copy && <p>{copy}</p>}</div>;
}

export function DemoTitle({slug,label,title,copy,children}: {slug:SampleSlug;label:string;title:string;copy:string;children?:ReactNode}) {
  return <section className="demo-wrap demo-subhead">
    <nav className="demo-crumb" aria-label="Breadcrumb"><Link href={sampleHref(slug)}>Home</Link><ChevronRight size={14} aria-hidden="true"/><span aria-current="page">{label}</span></nav>
    <p className="demo-kicker">{label}</p><h1 data-demo-hero-text>{title}</h1><p data-demo-hero-text>{copy}</p>{children}
  </section>;
}

export function DemoFaq({items}: {items:readonly (readonly [string,string])[]}) {
  return <section className="demo-section demo-faq"><div className="demo-wrap demo-split">
    <div><p className="demo-kicker">Frequently asked questions</p><h2 data-demo-lift>Good to know.</h2></div>
    <div>{items.map(([question,answer])=><details key={question}><summary>{question}<Plus size={18} aria-hidden="true"/></summary><p>{answer}</p></details>)}</div>
  </div></section>;
}

export function DemoTimeline({steps}: {steps:readonly (readonly [string,string])[]}) {
  return <ol className="demo-timeline">{steps.map(([title,copy],index)=><li key={title} data-demo-lift>
    <span aria-hidden="true">{String(index+1).padStart(2,"0")}</span><div><h3>{title}</h3><p>{copy}</p></div>
  </li>)}</ol>;
}

export function DemoCta({slug,label,title,copy,to,action}: {slug:SampleSlug;label:string;title:string;copy:string;to:string;action:string}) {
  return <section className="demo-callout"><div className="demo-wrap">
    <div><p className="demo-kicker">{label}</p><h2 data-demo-lift>{title}</h2></div>
    <div><p>{copy}</p><DemoLink slug={slug} to={to}>{action}</DemoLink></div>
  </div></section>;
}

export function DemoTextLink({slug,to,children}: {slug:SampleSlug;to:string;children:ReactNode}) {
  return <Link className="demo-text-link" href={sampleHref(slug,to)}>{children}<ArrowRight size={17} aria-hidden="true"/></Link>;
}

export function DemoDownLink({to,children}: {to:string;children:ReactNode}) {
  return <a className="demo-text-link" href={`#${to}`}>{children}<ArrowDown size={16} aria-hidden="true"/></a>;
}

