import {ArrowDown, ArrowUpRight, MapPin, Ruler} from "lucide-react";
import Link from "next/link";
import {photo,properties,sampleHref,type Property} from "@/data/samples";
import {DemoCta,DemoDownLink,DemoHeading,DemoLink,DemoPhoto,DemoTextLink,DemoTimeline,DemoTitle} from "./demo-shared";
import {FloorPlan,LocalEnquiry,PropertyCatalogue,PropertyRail,VisualGallery} from "./demo-interactions";

const slug="stillwell-properties";
const homes=properties.map(item=>item.name);

function EstateHome(){
  return <>
    <section className="demo-wrap estate-feature-hero" data-demo-hero>
      <div className="estate-hero-title"><div><p className="demo-kicker" data-demo-hero-text>Stillwell · Residential collection</p><h1 data-demo-hero-text>Homes with<br/> a point of view.</h1></div><div className="estate-hero-note" data-demo-hero-text><p>Explore a collection of distinctive fictional homes, from a coastal courtyard to a city loft.</p><DemoLink slug={slug} to="properties">Find a property</DemoLink></div></div>
      <figure className="estate-hero-visual"><DemoPhoto image={properties[0].photos[0]} priority/><figcaption><span><MapPin size={15} aria-hidden="true"/> Cedar Coast · Fictional location</span><Link href={sampleHref(slug,"properties/courtyard-house")}>The Courtyard House <ArrowUpRight size={17} aria-hidden="true"/></Link></figcaption></figure>
    </section>
    <section className="demo-section estate-sand"><div className="demo-wrap">
      <DemoHeading label="The collections" title="Featured developments." copy="Three homes with distinct settings, materials and ways to live. All properties are fictional."/>
      <PropertyRail>{properties.map((item,index)=><article className="property-feature" key={item.id}>
        <DemoPhoto image={item.photos[0]}/><div><p className="demo-kicker">0{index+1} / {item.tag}</p><h3>{item.name}</h3><p>{item.location} · {item.type} · {item.area}</p><DemoTextLink slug={slug} to={"properties/"+item.id}>View property</DemoTextLink></div>
      </article>)}</PropertyRail>
    </div></section>
    <section className="demo-section estate-story"><div className="demo-wrap demo-split" data-demo-parallax>
      <DemoPhoto image={photo("estate-living","Illustrative interior with glass walls and timber accents")} className="detail-photo"/><div><p className="demo-kicker">Architecture & setting</p><h2 data-demo-lift>Look beyond the front door.</h2><p>Our listing format takes you from the architecture and room layout to everyday amenities and the surrounding neighbourhood.</p><DemoTextLink slug={slug} to="about">About Stillwell</DemoTextLink><a className="demo-text-link" href="#viewings">Plan a site visit <ArrowDown size={16} aria-hidden="true"/></a></div>
    </div></section>
    <EstateViewing/>
  </>;
}

function EstateViewing({item}: {item?:Property}){
  return <section id="viewings" className="demo-section estate-dark"><div className="demo-wrap demo-split">
    <div><p className="demo-kicker">Viewing demonstration</p><h2 data-demo-lift>Step inside.</h2><p>Choose a property, date and example time. This preview does not check availability or book an actual site visit.</p></div>
    <LocalEnquiry mode="viewing" choices={homes} initial={item?.name}/>
  </div></section>;
}

export function EstatePage({path}:{path:string}){
  if(!path) return <EstateHome/>;
  if(path==="properties") return <>
    <DemoTitle slug={slug} label="Property search" title="Find your next home." copy="Search or refine the fictional listings by location, property type and whether you want to buy or rent."/>
    <section className="demo-section estate-sand"><div className="demo-wrap"><PropertyCatalogue/></div></section>
  </>;
  if(path==="about") return <>
    <DemoTitle slug={slug} label="About Stillwell" title="A closer look at where we live." copy="Stillwell is a fictional property brand built around architectural detail and thoughtful exploration."/>
    <section className="demo-section estate-sand"><div className="demo-wrap demo-split" data-demo-parallax><DemoPhoto image={photo("estate-kitchen","Illustrative living space with open stairs and large windows")} priority className="detail-photo"/><div><p className="demo-kicker">Our approach</p><h2 data-demo-lift>Context comes first.</h2><DemoTimeline steps={[["Explore the setting","Read about how the fictional neighbourhood is laid out."],["Understand the home","Look through labelled image galleries, amenities and floor plan illustrations."],["Plan a viewing","Preview a site visit or try a local enquiry without contacting a brokerage."]]}/></div></div></section>
    <DemoCta slug={slug} label="The collection" title="See the homes." copy="Browse three fictional properties and compare their settings." to="properties" action="Browse properties"/>
  </>;
  if(path==="contact") return <>
    <DemoTitle slug={slug} label="Contact" title="Tell us what you’re looking for." copy="Preview an enquiry about a fictional home or try the site visit interface."/>
    <section className="demo-section estate-sand"><div className="demo-wrap demo-split"><div><p className="demo-kicker">Property enquiry</p><h2 data-demo-lift>Ask about a home.</h2><p>Choose a property and enter an example question. The form is a local demo.</p></div><LocalEnquiry mode="message" choices={homes}/></div></section>
    <EstateViewing/>
  </>;
  const item=properties.find(property=>path==="properties/"+property.id);
  if(!item) return null;
  return <>
    <DemoTitle slug={slug} label={item.location+" · "+item.intent} title={item.name} copy={item.intro}><div className="demo-button-row"><DemoDownLink to="viewings">Plan a site visit</DemoDownLink><DemoTextLink slug={slug} to="properties">All properties</DemoTextLink></div></DemoTitle>
    <section className="demo-section estate-sand estate-detail-visual"><div className="demo-wrap demo-split">
      <VisualGallery images={item.photos} label={item.name+" illustrative property gallery"}/>
      <div><p className="demo-kicker">{item.tag}</p><h2 data-demo-lift>Property at a glance.</h2>
        <dl className="property-facts"><div><dt>Property type</dt><dd>{item.type}</dd></div><div><dt>Illustrative area</dt><dd>{item.area}</dd></div><div><dt>Bedrooms</dt><dd>{item.beds}</dd></div><div><dt>Bathrooms</dt><dd>{item.baths}</dd></div></dl>
        <h3>Amenities</h3><ul className="demo-bullets">{item.amenities.map(value=><li key={value}>{value}</li>)}</ul>
      </div>
    </div></section>
    <section className="demo-section"><div className="demo-wrap demo-split"><div><p className="demo-kicker"><Ruler size={16} aria-hidden="true"/> Layout study</p><h2 data-demo-lift>Explore the floor plan.</h2><p>Choose a room to highlight it and trace how the example home is arranged.</p><p className="demo-aside-note">Illustrative layout, not to scale or suitable for construction.</p></div><FloorPlan rooms={item.rooms}/></div></section>
    <section className="demo-section estate-sand"><div className="demo-wrap demo-split"><div><p className="demo-kicker">Neighbourhood highlights</p><h2 data-demo-lift>Life in {item.location}.</h2></div><p>{item.neighbourhood}</p></div></section>
    <EstateViewing item={item}/>
    <section className="demo-section"><div className="demo-wrap demo-split"><div><p className="demo-kicker">Property enquiry</p><h2 data-demo-lift>Ask about {item.name}.</h2><p>Preview a message about the home, amenities or example viewing process.</p></div><LocalEnquiry mode="message" choices={homes} initial={item.name}/></div></section>
  </>;
}

