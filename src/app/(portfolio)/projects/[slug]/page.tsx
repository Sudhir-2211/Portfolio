import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { projects, projectStatus } from "@/data/projects";
import { Action, ContactCallout, SectionLabel } from "@/components/shared";
import { pageMetadata } from "@/lib/metadata";

type Props = {params: Promise<{slug: string}>};
export const dynamicParams = false;
export function generateStaticParams() { return projects.map(({slug}) => ({slug})); }
export async function generateMetadata({params}: Props) {
  const {slug} = await params;
  const project = projects.find(item => item.slug === slug);
  return project ? pageMetadata(`${project.title} Case Study`, project.description, `/projects/${slug}`, project.images[0]) : {};
}

export default async function CaseStudy({params}: Props) {
  const {slug} = await params;
  const index = projects.findIndex(item => item.slug === slug);
  const project = projects[index];
  if (!project) notFound();
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  return <>
    <section className="subhero case-hero"><div className="wrap">
      <Link className="back-link" href="/projects"><ArrowLeft size={17} aria-hidden="true" /> All projects</Link>
      <SectionLabel>{projectStatus(project)} · {project.category}</SectionLabel>
      <h1>{project.title}<span>.</span></h1>
      <p>{project.description}</p>
      <div className="hero-actions">
        {project.liveUrl && <Action external href={project.liveUrl}>Visit live website</Action>}
        {project.demoRoute && <Action href={project.demoRoute}>Open interactive demo</Action>}
        {project.sourceUrl && <Action secondary external href={project.sourceUrl}>View source</Action>}
      </div>
    </div></section>

    {project.images.length > 0 && <section className="wrap case-gallery" aria-label="Project screenshots">
      {project.images.map((image,index) => <figure key={image.src} className={image.height > image.width ? "mobile-preview" : "desktop-preview"}>
        <div className="case-image-mask"><Image {...image} alt={image.alt} preload={index === 0} unoptimized data-parallax={index === 0 ? "" : undefined} /></div>
        <figcaption>{image.alt}</figcaption>
      </figure>)}
    </section>}

    <section className="section"><div className="wrap case-content">
      <div><SectionLabel>Case study</SectionLabel><h2>Project overview<span>.</span></h2><p className="case-intro">{project.description}</p><h3>Objective</h3><p>{project.objective}</p><h3>Scope</h3><p>{project.scope}</p>
        {project.kind === "client" && <Link className="back-link" href="/blog/choose-web-developer-chennai">Read the Chennai web developer hiring guide <ArrowRight size={16} aria-hidden="true"/></Link>}
      </div>
      <div><h3>Role</h3><p>{project.role}</p><h3>Features</h3><ul className="case-features">{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul><h3>Implementation</h3><ul className="stack-tags" aria-label="Technology used">{project.stack.map(item => <li key={item}>{item}</li>)}</ul></div>
    </div></section>

    <nav className="wrap case-navigation" aria-label="Case study navigation">
      <Link href={`/projects/${previous.slug}`}><ArrowLeft size={19} aria-hidden="true" /><span><small>Previous project</small>{previous.title}</span></Link>
      <Link href={`/projects/${next.slug}`}><span><small>Next project</small>{next.title}</span><ArrowRight size={19} aria-hidden="true" /></Link>
    </nav>
    <ContactCallout />
  </>;
}


