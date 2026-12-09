export const site = {
  brand: "SK.dev",
  name: "Sudhir Kumar J",
  initials: "SK",
  role: "Freelance Full-Stack Web Developer",
  location: "Chennai, India",
  serviceAreas: ["Chennai", "Anna Nagar", "Korattur", "Ambattur", "Mogappair", "Padi", "Villivakkam"],
  university: "SRM Institute of Science and Technology",
  headline: "Design. Develop. Deliver.",
  summary: "I design and develop modern, responsive websites and full-stack applications that help businesses establish a professional online presence.",
  about: [
    "I'm Sudhir Kumar J, a Computer Science and Engineering student specializing in Artificial Intelligence and Machine Learning at SRM Institute of Science and Technology, Kattankulathur, and an independent freelance full-stack web developer.",
    "I combine technical knowledge with creative design to build modern, responsive and engaging digital experiences. My focus is on developing professional websites that help businesses establish a strong online presence and connect with their customers.",
  ],
  availability: "Available for remote projects",
  portrait: null as { src: string; alt: string; width: number; height: number } | null,
  email: "sudhirkumarjpml@gmail.com",
  emailUrl: "mailto:sudhirkumarjpml@gmail.com",
  whatsappNumber: "+91 9600176771",
  whatsappUrl: "https://wa.me/919600176771",
  whatsappMessage: "Hi Sudhir, I came across your portfolio and would like to discuss a website development project.",
  socials: [] as { label: string; url: string }[],
  services: [
    ["Business websites", "A responsive site that explains what you do, shows your work and gives customers a clear way to get in touch."],
    ["E-commerce development", "Product catalogues, storefronts and an agreed checkout integration for businesses selling online."],
    ["Full-stack applications", "Custom interfaces, data and admin workflows built around what your users need to get done."],
    ["Website redesign", "A clearer structure and a cohesive visual design that works across phones, tablets and desktops."],
    ["SEO & performance", "Search-friendly page structure, metadata and practical improvements to browser load times."],
    ["Hosting & maintenance", "Launch support, handover and ongoing fixes or updates agreed around your project."],
  ],
} as const;

export const projectWhatsAppUrl = site.whatsappUrl + "?text=" + encodeURIComponent(site.whatsappMessage);

export function publicUrl(value?: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

const configuredSiteUrl = publicUrl(process.env.SITE_URL);
export const siteUrl =
  configuredSiteUrl && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production")
    ? new URL(configuredSiteUrl).origin
    : undefined;
