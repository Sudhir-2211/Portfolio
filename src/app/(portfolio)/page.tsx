import Image from "next/image";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { Action, ContactCallout, ProjectCard, SectionLabel } from "@/components/shared";
import { Kinetic } from "@/components/reveal";
import { site, siteUrl, publicUrl } from "@/config/site";
import { featuredProjects } from "@/data/projects";
import { ClientOffer } from "@/components/client-offer";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Freelance Full-Stack Web Developer in Chennai",
  "Sudhir Kumar J builds responsive business websites, storefronts and full-stack applications for Chennai businesses. View completed work and interactive demos.",
  "/",
);
const heroWords = ["DESIGN.","DEVELOP.","DELIVER."];

const steps = [
  ["Discovery", "We define what the site needs to achieve and who it serves."],
  ["Design", "I map the pages and develop a visual direction you can review."],
  ["Development", "I build the responsive pages and connect the features we agreed on."],
  ["Testing", "I check key flows, accessibility and layouts across screen sizes."],
  ["Launch & handover", "I help launch the site and document how to manage it."],
];
const questions = [
  ["What kinds of projects do you take on?", "I build business websites, storefronts, redesigns and full-stack applications. We’ll agree on pages, features and deliverables before work begins."],
  ["How long will my project take?", "Timing depends on the scope, content and feedback schedule. I’ll propose a timeline after we discuss what you need."],
  ["How is pricing decided?", "I quote based on the agreed requirements, including pages, integrations and support."],
  ["Who owns the domain and hosting?", "We agree on domain and hosting arrangements before work begins. If you already have accounts, we can work with them."],
  ["Can I request revisions?", "Yes. We’ll agree on review points and revision rounds when we define the scope."],
  ["Do you provide ongoing maintenance?", "Yes, by agreement. Support can include updates, fixes and small improvements after launch."],
];

function OrbitalProfile() {
  return <div className="hero-orbit">
    <div className="orbit-grid" aria-hidden="true"/>
    <div className="orbit-frame" aria-hidden="true"><i/><i/><i/><i/></div>
    {site.portrait ? <Image src={site.portrait.src} alt={site.portrait.alt} width={site.portrait.width} height={site.portrait.height} sizes="(max-width: 650px) 90vw, 42vw" preload className="orbit-portrait" /> :
      <div className="orbit-art" aria-hidden="true">
        <div className="orbit-core">
          {Array.from({length:14},(_,index)=><i key={index} style={{"--ring-angle":(index*12.86)+"deg"} as CSSProperties}/>)}
        </div>
        <div className="orbit-scan"><i/></div>
        <span className="orbit-monogram">SK<span>.</span></span>
      </div>}
    <div className="orbit-caption"><span>SK.dev</span><span>Chennai, India</span></div>
  </div>;
}

export default function HomePage() {
  const socials = site.socials.map(({url}) => publicUrl(url)).filter(Boolean);
  const personId = siteUrl ? new URL("/#sudhir-kumar-j", siteUrl).href : undefined;
  const person = {
    "@context": "https://schema.org", "@type": "Person", "@id": personId,
    name: site.name, jobTitle: site.role, url: siteUrl,
    affiliation: { "@type": "CollegeOrUniversity", name: site.university },
    homeLocation: { "@type": "Place", name: site.location },
    knowsAbout: ["Web development", "Artificial intelligence", "Machine learning"],
    sameAs: socials.length ? socials : undefined,
  };
  const service = {
    "@context": "https://schema.org", "@type": "Service", name: "Freelance web development",
    serviceType: site.services.map(([name]) => name),
    areaServed: site.serviceAreas.map(name => ({ "@type": "Place", name })),
    provider: personId ? { "@id": personId } : { "@type": "Person", name: site.name },
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify([person,service]).replace(/</g,"\\u003c")}} />
    <section className="studio-hero">
      <div className="hero-ambient" aria-hidden="true" />
      <div className="wrap studio-hero-inner">
        <div className="hero-intro hero-profile"><p className="hero-name">{site.name}</p><p>{site.role}</p></div>
        <h1 className="studio-headline" aria-label={site.headline}><span className="sr-only">{site.headline}</span>{heroWords.map(word=><span key={word} className="hero-line" aria-hidden="true">{Array.from(word,(letter,index)=><span key={index} className="hero-letter">{letter}</span>)}</span>)}</h1>
        <OrbitalProfile />
        <div className="hero-signoff hero-profile"><p>I build websites independently for businesses worldwide.</p>
          <div className="hero-actions"><Action href="/projects" magnetic>View Projects</Action><Action href="/contact" secondary magnetic>Contact</Action></div>
        </div>
        <div className="studio-hero-bottom"><Link href="/#work"><span className="scroll-arrow"><ArrowDown size={17} aria-hidden="true" /></span>Scroll to work</Link>{site.availability && <span className="availability-label"><i />{site.availability}</span>}</div>
      </div>
    </section>

    <ClientOffer placement="home" />

    <section id="work" className="section work-section editorial-work">
      <div className="wrap section-heading split-heading"><div><SectionLabel>Portfolio</SectionLabel><h2><Kinetic>Selected work.</Kinetic></h2></div><Link className="text-link" href="/projects">Explore all projects <ArrowUpRight size={18} aria-hidden="true" /></Link></div>
      <div className="gallery-scroll"><div className="gallery-stage">
        <div className="gallery-track">{featuredProjects.map((project,index)=><ProjectCard key={project.slug} project={project} number={index+1} />)}</div>
        <div className="gallery-meter" aria-hidden="true"><span /></div>
      </div></div>
    </section>

    <section id="about" className="section paper-section">
      <div className="wrap about-editorial">
        <div className="about-sticky"><SectionLabel>About</SectionLabel><h2><Kinetic>I’m Sudhir.</Kinetic></h2></div>
        <div className="about-story">{site.about.map(paragraph=><p key={paragraph}>{paragraph.split(" ").map((word,index)=><span key={index} className="story-word">{word} </span>)}</p>)}<h3>Tools I work with</h3><ul className="stack-tags" aria-label="Technology stack">{["Next.js","React","TypeScript","Tailwind CSS","Supabase","PostgreSQL"].map(tool=><li key={tool}>{tool}</li>)}</ul>
          {site.socials.length > 0 && <div className="social-links">{site.socials.map(({label,url})=>{const href=publicUrl(url);return href&&<a key={label} href={href} target="_blank" rel="noopener noreferrer">{label} <ArrowUpRight size={15} aria-hidden="true"/></a>;})}</div>}
        </div>
      </div>
    </section>

    <section id="services" className="section service-editorial">
      <div className="wrap"><div className="section-heading"><SectionLabel>Services</SectionLabel><h2><Kinetic>What I can build.</Kinetic></h2></div>
        <div className="service-list">{site.services.map(([title,copy],index)=><details key={title}><summary><span className="service-number" aria-hidden="true">{String(index+1).padStart(2,"0")}</span><span>{title}</span><span className="service-plus"><Plus aria-hidden="true" /></span></summary><div className="service-body"><p>{copy}</p></div></details>)}</div>
        <ClientOffer placement="services" />
      </div>
    </section>

    <section className="section process-section studio-process"><div className="wrap"><div className="section-heading"><SectionLabel>Process</SectionLabel><h2><Kinetic>How we’ll work.</Kinetic></h2></div><ol className="process-list">{steps.map(([title,copy],index)=><li key={title}><span className="process-number">{String(index+1).padStart(2,"0")}</span><span className="process-copy"><strong>{title}</strong><span>{copy}</span></span><ArrowRight size={20} aria-hidden="true" /></li>)}</ol></div></section>

    <section className="section faq-section studio-faq"><div className="wrap faq-grid"><div><SectionLabel>FAQ</SectionLabel><h2><Kinetic>Before we get started.</Kinetic></h2></div><div>{questions.map(([question,answer])=><details key={question}><summary>{question}<Plus size={19} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></div></section>
    <ContactCallout />
  </>;
}

