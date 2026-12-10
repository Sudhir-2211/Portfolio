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
    role: "I designed and developed the website, using Next.js to keep the tailoring catalogue, gallery and branch information available through individual public pages.",
    scope: "I built the tailoring catalogue, design gallery, pricing guide and branch contact pages. Customers can compare stitching services and garment designs before deciding which Korattur branch to contact. The price guide gives them a starting point for a discussion, and each branch has a separate contact path.",
    features: ["Responsive service catalogue", "Design gallery by garment category", "Public price guide", "Contact options for both Korattur branches"],
    stack: ["Next.js"], images: sampleImages("raaji", "Raaji Ladies Fashion"),
    liveUrl: "https://raajifashion.studio/", featured: true, status: "published",
  },
  {
    slug: "daylight-dental", title: "Daylight Dental", kind: "demo", category: "Healthcare",
    description: "I designed a dental practice concept with treatment guides, a clinic gallery and an appointment preview.",
    objective: "I wanted visitors to understand the care options and feel prepared before exploring a first appointment.",
    role: "I designed and developed the fictional clinic, including the treatment navigation, image gallery and responsive appointment preview.",
    scope: "The site lets patients compare four treatment pages, view clinic facilities and use journal guides to prepare questions for a first visit. The smile comparison is illustrative. The appointment flow demonstrates how visitors could choose a treatment and enter contact details without sending any information to a real clinic.",
    features: ["Four treatment detail pages", "Interactive illustrative smile comparison", "Clinician profiles and clinic gallery", "Care journal and FAQs", "Local appointment and contact previews"],
    stack: ["Next.js", "TypeScript", "CSS", "GSAP"], images: sampleImages("daylight-dental", "Daylight Dental"),
    demoRoute: "/samples/daylight-dental", featured: true, status: "published",
  },
  {
    slug: "fieldnote-academy", title: "Fieldnote Academy", kind: "demo", category: "Education",
    description: "I built a school concept where families can compare programmes, explore campus and preview an admissions enquiry.",
    objective: "I wanted families to find the right programme and get a clear picture of a school day before enquiring.",
    role: "I designed and developed the education concept, including the programme hierarchy, campus guide and calendar filters.",
    scope: "Families can begin with a curriculum stage, explore the relevant programme and then review admissions. Campus and student-life pages show the facilities and daily activities separately from entry requirements. The filterable calendar provides a place for updates, and the admissions form is a local demonstration.",
    features: ["Programme and curriculum detail pages", "Interactive campus guide and gallery", "Filterable calendar and announcements", "Faculty profiles and principal’s message", "Local admission and contact previews"],
    stack: ["Next.js", "TypeScript", "CSS", "GSAP"], images: sampleImages("school", "Fieldnote Academy"),
    demoRoute: "/samples/fieldnote-academy", featured: true, status: "published",
  },
  {
    slug: "stillwell-properties", title: "Stillwell Properties", kind: "demo", category: "Real estate",
    description: "I created a luxury property concept with searchable listings, floor plans and a site-visit preview.",
    objective: "I wanted buyers and renters to find a suitable example home and explore the layout, amenities and neighbourhood.",
    role: "I designed and developed the fictional property catalogue, from the listing filters to the individual property pages.",
    scope: "Visitors can narrow a featured collection by location, property type or listing type, then compare the galleries, illustrative floor plans and neighbourhood details for three properties. Each detail page carries the selected property into the viewing and enquiry previews, so visitors can see what they would be asking about.",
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


