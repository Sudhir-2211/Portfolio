import Link from "next/link";
import {ArrowUpRight,Globe2} from "lucide-react";
import {Kinetic} from "./reveal";

const title="FREE Domain & Hosting for the First Year";

export function ClientOffer({placement}: {placement:"home"|"services"|"contact"}) {
  const Heading=placement==="services" ? "h3" : "h2";
  return <aside className={`client-offer offer-${placement}`} id={placement==="home" ? "client-offer" : undefined} aria-label="First-year website offer">
    <div className={placement==="home" ? "wrap offer-content" : "offer-content"}>
      <div className="offer-copy">
        <Globe2 size={21} aria-hidden="true"/>
        <Heading><Kinetic>{title}</Kinetic></Heading>
        <p>Get a professionally developed website with complimentary standard domain registration and hosting for the first year.</p>
        <p className="offer-terms">For eligible website development projects, standard domain extensions and hosting plans. Renewal charges apply after the first year.</p>
      </div>
      {placement!=="contact" && <Link className="offer-link" href="/contact#project-enquiry">Ask about this offer <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    </div>
  </aside>;
}

