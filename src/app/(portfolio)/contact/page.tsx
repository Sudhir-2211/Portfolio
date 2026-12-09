import { Globe2 } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { SectionLabel } from "@/components/shared";
import { site } from "@/config/site";
import { ContactLinks } from "@/components/contact-links";
import { ClientOffer } from "@/components/client-offer";
import { contactAvailable } from "@/lib/contact-server";
import { pageMetadata } from "@/lib/metadata";
import { Kinetic } from "@/components/reveal";

export const metadata = pageMetadata(
  "Contact a Freelance Web Developer in Chennai",
  "Contact Sudhir Kumar J to discuss a business website, redesign or application in Chennai, including Anna Nagar, Korattur and Ambattur.",
  "/contact",
);
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const available=await contactAvailable();
  return <section className="subhero contact-page"><div className="wrap contact-grid">
    <div><SectionLabel>Contact</SectionLabel><h1><Kinetic>Let’s build something.</Kinetic></h1><p>Share what you’re looking for, where you are in the process, and when you’d like to get started.</p><p className="contact-location"><Globe2 size={18} aria-hidden="true" /><span>{site.location}<br />Working with businesses in {site.serviceAreas.slice(1, -1).join(", ")} and {site.serviceAreas.at(-1)}. Available for remote work.</span></p>
      <ContactLinks />
      <ClientOffer placement="contact" />
    </div>
    <ContactForm available={available} />
  </div></section>;
}

