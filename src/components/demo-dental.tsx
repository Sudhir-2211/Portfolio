import Link from "next/link";
import {ArrowRight, Sparkles} from "lucide-react";
import {articles,dental,sampleHref,treatments} from "@/data/samples";
import {DemoCta,DemoDownLink,DemoFaq,DemoHeading,DemoLink,DemoPhoto,DemoTextLink,DemoTimeline,DemoTitle} from "./demo-shared";
import {LocalEnquiry,SmileCompare,VisualGallery} from "./demo-interactions";

const slug="daylight-dental";
const treatmentNames=treatments.map(item=>item.name);

function TreatmentCatalogue() {
  return <div className="dental-treatment-list">{treatments.map((item,index)=><Link href={sampleHref(slug,"treatments/"+item.id)} key={item.id} className="dental-treatment-card" data-demo-lift>
    <span className="dental-treatment-index">0{index+1}</span><div><p className="demo-kicker">{item.group}</p><h3>{item.name}</h3><p>{item.intro}</p></div><span className="dental-treatment-arrow"><ArrowRight size={20} aria-hidden="true"/></span>
  </Link>)}</div>;
}

function DentalBook({initial}: {initial?:string}) {
  return <section id="appointments" className="demo-section dental-soft"><div className="demo-wrap demo-split">
    <div><p className="demo-kicker">Appointment preview</p><h2 data-demo-lift>Let’s plan a visit.</h2><p>Choose a care topic and an example appointment time to see how the process works.</p><p className="demo-aside-note"><Sparkles size={17} aria-hidden="true"/> For a first visit, it’s fine to choose a general consultation.</p></div>
    <LocalEnquiry mode="appointment" initial={initial} choices={["First consultation",...treatmentNames]}/>
  </div></section>;
}

function DentalJourney(){
  return <section className="demo-section dental-soft"><div className="demo-wrap demo-split" data-demo-parallax>
    <div><p className="demo-kicker">The patient journey</p><h2 data-demo-lift>From first hello to follow-up.</h2><DemoPhoto image={dental.planning} className="dental-journey-photo"/></div>
    <DemoTimeline steps={dental.journey}/>
  </div></section>;
}

function DentalArticles() {
  return <div className="journal-grid">{articles.map(article=><article key={article.id} data-demo-lift><p className="demo-kicker">{article.tag}</p><h3>{article.title}</h3><p>{article.intro}</p><DemoTextLink slug={slug} to={"journal/"+article.id}>Read article</DemoTextLink></article>)}</div>;
}

function DentalHome() {
  return <>
    <section className="demo-wrap clinic-hero" data-demo-hero>
      <div className="clinic-hero-copy"><p className="demo-kicker" data-demo-hero-text>General, restorative & cosmetic dentistry</p><h1 data-demo-hero-text>Feel at ease in<br/> the dental chair.</h1><p data-demo-hero-text>Thoughtful dental care, from your first check-up to a treatment plan you can understand.</p><div className="demo-button-row" data-demo-hero-text><DemoLink slug={slug} to="appointments">Book a visit</DemoLink><DemoLink slug={slug} to="treatments" outline>Explore treatments</DemoLink></div></div>
      <figure className="clinic-hero-figure"><DemoPhoto image={dental.studio} priority/><figcaption><span>Daylight Dental</span><span>Illustrative treatment suite</span></figcaption></figure>
    </section>
    <section className="demo-section clinic-intro"><div className="demo-wrap">
      <DemoHeading label="Care at Daylight" title="Good care starts with a conversation." copy="We make space for questions and explain what each option involves before you make a decision."/>
      <TreatmentCatalogue/>
    </div></section>
    <DentalJourney/>
    <section className="demo-section"><div className="demo-wrap demo-split"><div><p className="demo-kicker">Patient education</p><h2 data-demo-lift>See how a comparison works.</h2><p>Move the slider to compare two illustrative smiles. A real examination is needed before discussing treatment options.</p><DemoTextLink slug={slug} to="treatments/cosmetic-dentistry">Explore cosmetic consultations</DemoTextLink></div><SmileCompare/></div></section>
    <section className="demo-section clinic-intro"><div className="demo-wrap"><DemoHeading label="Care journal" title="Prepare for your visit."/><DentalArticles/></div></section>
    <DemoFaq items={dental.faq}/>
    <DemoCta slug={slug} label="New patients" title="Take the first step." copy="Preview how booking works and choose what you’d like to discuss." to="appointments" action="Book a visit"/>
  </>;
}

function DentalClinic(){
  return <>
    <DemoTitle slug={slug} label="Our clinic" title="A calmer place for dental care." copy="Daylight is a fictional practice concept built around clear conversations and a comfortable visit."/>
    <section className="demo-section dental-soft"><div className="demo-wrap"><DemoHeading label="Care team" title="Meet the team." copy="These fictional clinician profiles show how a clinic could introduce who does what without relying on credentials or testimonials."/>
      <div className="profile-grid">{dental.team.map(item=><article key={item.name} data-demo-lift><span className="profile-initials" aria-hidden="true">{item.initials}</span><p className="demo-kicker">{item.role}</p><h3>{item.name}</h3><p>{item.copy}</p></article>)}</div>
    </div></section>
    <section className="demo-section"><div className="demo-wrap demo-split"><div><p className="demo-kicker">Facilities & gallery</p><h2 data-demo-lift>Take a look around.</h2><p>The sample clinic includes treatment rooms, a space to review digital scans, and private seating for conversations before a visit.</p><ul className="demo-bullets"><li>Private treatment suites</li><li>Digital planning and imaging area</li><li>Consultation seating</li></ul></div><VisualGallery images={[dental.studio,dental.planning,dental.examination]} label="Illustrative clinic gallery"/></div></section>
    <DentalJourney/>
    <DemoCta slug={slug} label="Planning a visit" title="Start with a conversation." copy="You can preview a first visit without choosing a treatment." to="appointments" action="Preview an appointment"/>
  </>;
}

export function DentalPage({path}: {path:string}) {
  if (!path) return <DentalHome/>;
  if (path==="clinic") return <DentalClinic/>;
  if (path==="treatments") return <>
    <DemoTitle slug={slug} label="Treatments" title="Care with a clear plan." copy="Explore four areas of care and see what an example consultation involves."/>
    <section className="demo-section dental-soft"><div className="demo-wrap"><TreatmentCatalogue/></div></section><DemoFaq items={dental.faq}/>
  </>;
  if (path==="appointments") return <>
    <DemoTitle slug={slug} label="Appointments" title="Book a visit." copy="This local preview lets you try the steps without reserving a time or sharing personal information."/>
    <DentalBook/>
  </>;
  if (path==="contact") return <>
    <DemoTitle slug={slug} label="Contact" title="How can we help?" copy="Explore appointment questions or preview a message to our fictional front desk."/>
    <section className="demo-section dental-soft"><div className="demo-wrap demo-split"><div><h2 data-demo-lift>Talk to the front desk.</h2><p>For the appointment experience, you can choose a topic, date and example time.</p><DemoLink slug={slug} to="appointments">Book a visit</DemoLink></div><LocalEnquiry mode="message" choices={["First visit","Accessibility question","Treatment information","Other"]}/></div></section>
    <DemoFaq items={dental.faq}/>
  </>;
  if (path==="journal") return <>
    <DemoTitle slug={slug} label="Care journal" title="Learn before your visit." copy="Short guides to help you prepare questions and understand your options."/>
    <section className="demo-section dental-soft"><div className="demo-wrap"><DentalArticles/></div></section>
  </>;
  const article=articles.find(item=>path==="journal/"+item.id);
  if(article) return <>
    <DemoTitle slug={slug} label={article.tag} title={article.title} copy={article.intro}/>
    <article className="demo-section dental-soft"><div className="demo-wrap demo-reading">{article.body.map(([title,copy])=><section key={title}><h2>{title}</h2><p>{copy}</p></section>)}{"source" in article && <p><a className="demo-text-link" href={article.source} target="_blank" rel="noopener noreferrer">American Dental Association oral-care guidance</a></p>}<DemoTextLink slug={slug} to="journal">All care articles</DemoTextLink></div></article>
  </>;
  const treatment=treatments.find(item=>path==="treatments/"+item.id);
  if(!treatment) return null;
  return <>
    <DemoTitle slug={slug} label={treatment.group} title={treatment.name} copy={treatment.intro}><DemoDownLink to="appointments">Plan a consultation</DemoDownLink></DemoTitle>
    <section className="demo-section"><div className="demo-wrap demo-split" data-demo-parallax><DemoPhoto image={treatment.image} priority className="detail-photo"/><div><p className="demo-kicker">What to expect</p><h2 data-demo-lift>Your consultation.</h2><p>{treatment.detail}</p><ul className="demo-bullets">{treatment.steps.map(step=><li key={step}>{step}</li>)}</ul></div></div></section>
    {treatment.id==="cosmetic-dentistry" && <section className="demo-section dental-soft"><div className="demo-wrap demo-split"><div><h2 data-demo-lift>Compare two illustrations.</h2><p>Use the slider to see how a consultation could explain visual differences.</p></div><SmileCompare/></div></section>}
    <DentalBook initial={treatment.name}/>
  </>;
}

