import { projects } from "@/data/projects";
import { ProjectLibrary } from "@/components/project-library";
import { ContactCallout, SectionLabel } from "@/components/shared";
import { pageMetadata } from "@/lib/metadata";

const description = "Explore a completed tailoring website for a Korattur business and interactive website concepts for healthcare, education and real estate.";
export const metadata = pageMetadata("Web Development Projects in Chennai", description, "/projects");

export default function ProjectsPage() {
  return <>
    <section className="subhero projects-hero"><div className="wrap"><SectionLabel>Project library</SectionLabel><div className="projects-heading"><h1>Projects<span>.</span></h1><p>Completed client work and interactive website concepts.</p></div></div></section>
    <section className="section library-section" aria-label="Project library"><div className="wrap"><ProjectLibrary projects={projects} /></div></section>
    <ContactCallout />
  </>;
}

