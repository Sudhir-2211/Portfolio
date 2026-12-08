import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { site, publicUrl } from "@/config/site";
import { Brand } from "./header";
import { ProjectPreview } from "./project-preview";
import { Kinetic } from "./reveal";
import { ContactLinks } from "./contact-links";
import { projectStatus, type Project } from "@/data/projects";

export function Action({href,children,secondary=false,external=false,magnetic=false}: {href:string;children:ReactNode;secondary?:boolean;external?:boolean;magnetic?:boolean}) {
  const className = `action ${secondary ? "secondary" : "primary"}`;
  const content = <span className="action-inner">{children}<ArrowUpRight size={17} aria-hidden="true" /></span>;
  return external
    ? <a className={className} href={href} target="_blank" rel="noopener noreferrer" data-magnetic={magnetic || undefined}>{content}</a>
    : <Link className={className} href={href} data-magnetic={magnetic || undefined}>{content}</Link>;
}

export function SectionLabel({children}: {children:ReactNode}) {
  return <p className="section-label">{children}</p>;
}

export function ProjectCard({project,number,eager=false}: {project:Project;number:number;eager?:boolean}) {
  const image = project.images[0];
  const href = `/projects/${project.slug}`;
  return <article className="project-card" data-project={project.slug}>
    <div className="project-index"><span aria-hidden="true">{String(number).padStart(2,"0")} /</span><p>{projectStatus(project)} · {project.category}</p></div>
    <ProjectPreview href={href} title={project.title} kind={project.kind}>
      <div className="project-window">
        {image && <Image className="work-image" src={image.src} alt={image.alt} width={image.width} height={image.height} loading={eager ? "eager" : "lazy"} unoptimized />}
      </div>
    </ProjectPreview>
    <div className="project-info">
      <h3><Link href={href}>{project.title}<ArrowUpRight aria-hidden="true" size={24}/></Link></h3>
      <p>{project.description}</p>
      <ul className="stack-tags" aria-label="Technology used">{project.stack.map(item=><li key={item}>{item}</li>)}</ul>
      <div className="project-actions">
        <Link href={href}>Case study <ArrowRight size={15} aria-hidden="true"/></Link>
        {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live website <ArrowUpRight size={15} aria-hidden="true"/></a>}
        {project.demoRoute && <Link href={project.demoRoute}>Open demo <ArrowUpRight size={15} aria-hidden="true"/></Link>}
      </div>
    </div>
  </article>;
}

export function ContactCallout() {
  return <section className="contact-callout studio-callout">
    <div className="wrap callout-inner">
      <div><SectionLabel>Get in touch</SectionLabel><h2><Kinetic>Let’s build something.</Kinetic></h2></div>
      <div><p>Tell me what you’re working on and what you’d like your website to do.</p><Action href="/contact" magnetic>Let’s Work Together</Action><ContactLinks compact /></div>
    </div>
  </section>;
}

export function Footer() {
  return <footer className="footer studio-footer">
    <div className="wrap">
      <div className="footer-rule" aria-hidden="true" />
      <div className="footer-main">
        <div><Brand /><p>{site.role}<br />{site.location}</p><ContactLinks /></div>
        <nav aria-label="Footer navigation"><Link href="/">Home</Link><Link href="/projects">Projects</Link><Link href="/#services">Services</Link><Link href="/#about">About</Link><Link href="/contact">Contact <ArrowUpRight size={14} aria-hidden="true"/></Link></nav>
        <Link href="#main-content" className="footer-cta">Back to top <ArrowUpRight size={16} aria-hidden="true"/></Link>
      </div>
      <div className="footer-end"><span>© {new Date().getFullYear()} {site.name}</span><div>{site.socials.map(({label,url})=>{const href=publicUrl(url);return href&&<a key={label} href={href} target="_blank" rel="noopener noreferrer">{label}</a>;})}</div></div>
    </div>
  </footer>;
}

