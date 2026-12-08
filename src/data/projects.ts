import { publicUrl } from "@/config/site";

type ProjectImage = { src: string; alt: string; width: number; height: number };
type Project = {
  slug: string; title: string; kind: "client" | "personal" | "demo"; category: string;
  description: string; objective: string; role: string; scope: string; features: string[];
  stack: string[]; images: ProjectImage[]; liveUrl?: string; sourceUrl?: string;
  demoRoute?: `/samples/${string}`; featured: boolean; status: "published" | "draft";
};

const sampleImages = (slug: string, title: string): ProjectImage[] => [
  { src: `/images/projects/${slug}-desktop.webp`, alt: `${title} homepage on desktop`, width: 1360, height: 875 },
  { src: `/images/projects/${slug}-mobile.webp`, alt: `${title} homepage on mobile`, width: 390, height: 844 },
];

const registry: Project[] = [
  {
    slug: "raaji-ladies-fashion", title: "Raaji Ladies Fashion", kind: "client", category: "Tailoring",
    description: "I built a business website for a ladies’ tailoring shop in Korattur, Chennai.",
    objective: "I wanted customers to explore stitching services, find design references and choose a Korattur branch to contact.",
    role: "I designed and developed the website.", scope: "I built the public-facing tailoring catalogue, design gallery, pricing guide and branch contact pages.",
    features: ["Responsive service catalogue", "Design gallery by garment category", "Public price guide", "Contact options for both Korattur branches"],
    stack: ["Next.js"], images: sampleImages("raaji", "Raaji Ladies Fashion"),
    liveUrl: "https://raajifashion.studio/", featured: true, status: "published",
  },
  {
    slug: "daylight-dental", title: "Daylight Dental", kind: "demo", category: "Healthcare",
    description: "I designed a dental practice concept with treatment guides, a clinic gallery and an appointment preview.",
    objective: "I wanted visitors to understand the care options and feel prepared before exploring a first appointment.",
    role: "I designed and developed the concept.", scope: "I built a standalone clinic site with treatment and journal pages, fictional care team profiles, facilities and an appointment flow.",
    features: ["Four treatment detail pages", "Interactive illustrative smile comparison", "Clinician profiles and clinic gallery", "Care journal and FAQs", "Local appointment and contact previews"],
    stack: ["Next.js", "TypeScript", "CSS", "GSAP"], images: sampleImages("daylight-dental", "Daylight Dental"),
    demoRoute: "/samples/daylight-dental", featured: true, status: "published",
  },
  {
    slug: "fieldnote-academy", title: "Fieldnote Academy", kind: "demo", category: "Education",
    description: "I built a school concept where families can compare programmes, explore campus and preview an admissions enquiry.",
    objective: "I wanted families to find the right programme and get a clear picture of a school day before enquiring.",
    role: "I designed and developed the concept.", scope: "I built a multi-page school site covering curriculum, faculty, admissions, campus facilities, student life and the school calendar.",
    features: ["Programme and curriculum detail pages", "Interactive campus guide and gallery", "Filterable calendar and announcements", "Faculty profiles and principal’s message", "Local admission and contact previews"],
    stack: ["Next.js", "TypeScript", "CSS", "GSAP"], images: sampleImages("school", "Fieldnote Academy"),
    demoRoute: "/samples/fieldnote-academy", featured: true, status: "published",
  },
  {
    slug: "stillwell-properties", title: "Stillwell Properties", kind: "demo", category: "Real estate",
    description: "I created a luxury property concept with searchable listings, floor plans and a site-visit preview.",
    objective: "I wanted buyers and renters to find a suitable example home and explore the layout, amenities and neighbourhood.",
    role: "I designed and developed the concept.", scope: "I built a standalone property site with a featured collection, search and filters, three property details, galleries and local viewing and enquiry flows.",
    features: ["Search by home, location or amenity", "Location, property type and listing filters", "Interactive image galleries and illustrative floor plans", "Amenity and neighbourhood details", "Property-specific local viewing and enquiry previews"],
    stack: ["Next.js", "TypeScript", "CSS", "GSAP"], images: sampleImages("estate", "Stillwell Properties"),
    demoRoute: "/samples/stillwell-properties", featured: false, status: "published",
  },
];

export const projects = registry.filter(project => project.status === "published").map(project => ({
  ...project, liveUrl: publicUrl(project.liveUrl), sourceUrl: publicUrl(project.sourceUrl),
}));
export const featuredProjects = projects.filter(project => project.featured).slice(0, 3);
export function projectStatus(project: Project) {
  return project.kind === "demo" ? "Concept / Demo" : "Completed work";
}
export type { Project };


