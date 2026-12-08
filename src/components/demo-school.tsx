import {ArrowUpRight,BookOpen,FlaskConical,Trees,Trophy} from "lucide-react";
import Link from "next/link";
import {programmes,school,sampleHref} from "@/data/samples";
import {DemoCta,DemoFaq,DemoHeading,DemoLink,DemoPhoto,DemoTextLink,DemoTimeline,DemoTitle} from "./demo-shared";
import {CampusGuide,EventCalendar,LocalEnquiry,VisualGallery} from "./demo-interactions";

const slug="fieldnote-academy";
const admissions=[
  ["Explore the programme","Find the stage that matches your child’s age and read about the curriculum and school day."],
  ["Visit the campus","In a live school, a visit would give families time to see learning spaces and speak to the admissions team."],
  ["Start an enquiry","Use the sample form to practice selecting a programme and sharing a question."],
  ["Plan next steps","The example journey ends with a discussion about placement, records and start dates."],
] as const;

function ProgrammeCards(){
  return <div className="school-programmes">{programmes.map((item,index)=><article key={item.id} data-demo-lift>
    <DemoPhoto image={item.image}/><div><p className="demo-kicker">0{index+1} / {item.ages}</p><h3>{item.name}</h3><p>{item.intro}</p><DemoTextLink slug={slug} to={"academics/"+item.id}>Explore {item.name.toLowerCase()}</DemoTextLink></div>
  </article>)}</div>;
}

function SchoolHome(){
  return <>
    <section className="school-campus-hero" data-demo-hero><DemoPhoto image={school.campus} priority/>
      <div className="demo-wrap school-hero-content"><p className="demo-kicker" data-demo-hero-text>Independent day school concept</p><h1 data-demo-hero-text>A place to grow<br/> your curiosity.</h1><p data-demo-hero-text>From a first question to an independent project, find out what learning looks like at Fieldnote.</p><div className="demo-button-row" data-demo-hero-text><DemoLink slug={slug} to="admissions">Explore admissions</DemoLink><DemoLink slug={slug} to="campus" outline>Tour the campus</DemoLink></div></div>
      <p className="school-image-note">Illustrative campus photography</p>
    </section>
    <section className="school-quick-links"><div className="demo-wrap">{[["Academic programmes","academics",BookOpen],["Campus facilities","campus",Trees],["Calendar & events","school-life",Trophy]].map(([title,to,Icon])=>{const Mark=Icon as typeof BookOpen;return <Link href={sampleHref(slug,String(to))} key={String(to)}><Mark size={21} aria-hidden="true"/><span>{String(title)}</span><ArrowUpRight size={17} aria-hidden="true"/></Link>;})}</div></section>
    <section className="demo-section"><div className="demo-wrap"><DemoHeading label="Learning at Fieldnote" title="An education in asking why." copy="Our sample curriculum grows with students, from guided exploration to independent research."/><ProgrammeCards/></div></section>
    <section className="demo-section school-deep"><div className="demo-wrap demo-split" data-demo-parallax><div><p className="demo-kicker">Beyond the classroom</p><h2 data-demo-lift>See learning in action.</h2><p>Explore spaces for science, reading, sport and shared project work.</p><DemoLink slug={slug} to="campus">Explore the campus</DemoLink></div><DemoPhoto image={school.class} className="school-feature-photo"/></div></section>
    <section className="demo-section"><div className="demo-wrap demo-split"><div><p className="demo-kicker">School events</p><h2 data-demo-lift>Look ahead at Fieldnote.</h2><p>The sample calendar offers a glimpse of admissions visits, extracurricular activities and student exhibitions.</p><DemoTextLink slug={slug} to="school-life">View school life</DemoTextLink></div><EventCalendar/></div></section>
    <DemoCta slug={slug} label="Admissions" title="Imagine a day at Fieldnote." copy="Read the admissions journey and preview a programme enquiry." to="admissions" action="Visit admissions"/>
  </>;
}

export function SchoolPage({path}:{path:string}){
  if (!path) return <SchoolHome/>;
  if(path==="about") return <>
    <DemoTitle slug={slug} label="About Fieldnote" title="A school built around inquiry." copy="Fieldnote is a fictional independent day school for students to investigate, debate and build together."/>
    <section className="demo-section school-paper"><div className="demo-wrap demo-split"><div><p className="demo-kicker">Vision</p><h2 data-demo-lift>Curious, capable learners.</h2><p>We imagine a school where students grow confident in testing ideas and able to listen well when others see things differently.</p></div><div><p className="demo-kicker">Mission</p><h2 data-demo-lift>Make room for good questions.</h2><p>Daily learning combines subject knowledge, practical investigation and reflection, supported by a community that values participation.</p></div></div></section>
    <section className="demo-section"><div className="demo-wrap demo-split"><div><p className="demo-kicker">Principal’s message</p><h2 data-demo-lift>A welcome from Maya Iyer.</h2></div><blockquote className="school-principal">“The best part of a learning day is often when a student asks a question that changes what everyone thought they knew.”<footer>Fictional principal’s message</footer></blockquote></div></section>
    <section className="demo-section school-deep"><div className="demo-wrap"><DemoHeading label="Faculty" title="Meet the learning team." copy="Illustrative profiles for this concept school."/><div className="faculty-grid">{school.faculty.map(([name,role,copy])=><article key={name} data-demo-lift><p className="demo-kicker">{role}</p><h3>{name}</h3><p>{copy}</p></article>)}</div></div></section>
  </>;
  if(path==="academics") return <>
    <DemoTitle slug={slug} label="Academics" title="A curriculum that grows with you." copy="Explore three fictional programmes and examples of learning at each stage."/>
    <section className="demo-section school-paper"><div className="demo-wrap"><ProgrammeCards/></div></section>
    <DemoCta slug={slug} label="Next steps" title="Find the right starting point." copy="Use an example enquiry to ask about the programme that interests you." to="admissions" action="Explore admissions"/>
  </>;
  if(path==="admissions") return <>
    <DemoTitle slug={slug} label="Admissions" title="Your first steps at Fieldnote." copy="See how an independent school could guide families from their first visit to an admissions enquiry."/>
    <section className="demo-section school-paper"><div className="demo-wrap demo-split"><div><p className="demo-kicker">Admissions process</p><h2 data-demo-lift>Get to know the school.</h2><p>Explore the sample steps before trying an admissions enquiry.</p></div><DemoTimeline steps={admissions}/></div></section>
    <section className="demo-section"><div className="demo-wrap demo-split"><div><p className="demo-kicker">Enquiry preview</p><h2 data-demo-lift>Ask about a programme.</h2><p>Use fictional details to preview the experience. No application is received.</p></div><LocalEnquiry mode="admission" choices={programmes.map(item=>item.name)}/></div></section>
    <DemoFaq items={school.faq}/>
  </>;
  if(path==="campus") return <>
    <DemoTitle slug={slug} label="Campus" title="Spaces for learning." copy="Explore where the fictional school’s students read, make, investigate and move."/>
    <section className="demo-section school-paper"><div className="demo-wrap"><DemoHeading label="Interactive campus guide" title="Choose a space."/><CampusGuide/></div></section>
    <section className="demo-section"><div className="demo-wrap demo-split"><div><p className="demo-kicker">Photo gallery</p><h2 data-demo-lift>Look around campus.</h2><p>Illustrative photography of the kinds of spaces Fieldnote would provide.</p></div><VisualGallery images={[school.campus,...school.facilities.map(item=>item.image)]} label="Illustrative campus photo gallery"/></div></section>
  </>;
  if(path==="school-life") return <>
    <DemoTitle slug={slug} label="School life" title="More ways to take part." copy="See examples of sports, clubs, student events and the rhythm of an academic year."/>
    <section className="demo-section school-deep"><div className="demo-wrap"><DemoHeading label="Student life" title="A place to find your interests."/><div className="faculty-grid">
      {[["Sports","Team games, skills sessions and time outdoors.",Trophy],["Science & design","Practical clubs for testing ideas through small builds and group experiments.",FlaskConical],["Arts & performance","Rehearsals, exhibitions and student-led performances.",BookOpen]].map(([name,copy,Icon])=>{const Mark=Icon as typeof BookOpen;return <article key={String(name)} data-demo-lift><Mark aria-hidden="true"/><h3>{String(name)}</h3><p>{String(copy)}</p></article>;})}
    </div></div></section>
    <section className="demo-section"><div className="demo-wrap demo-split"><div><p className="demo-kicker">Announcements & academic calendar</p><h2 data-demo-lift>Plan the school year.</h2><p>Use the month filter to browse illustrative dates. Open an entry to read the sample announcement.</p><dl className="school-terms">{school.terms.map(([name,period,copy])=><div key={name}><dt>{name} <span>{period}</span></dt><dd>{copy}</dd></div>)}</dl></div><EventCalendar/></div></section>
  </>;
  if(path==="contact") return <>
    <DemoTitle slug={slug} label="Contact" title="Start a conversation." copy="Preview how a family might contact admissions or ask about day-to-day school life."/>
    <section className="demo-section school-paper"><div className="demo-wrap demo-split"><div><h2 data-demo-lift>Family enquiries.</h2><p>For a programme-specific question, use the admissions enquiry. The form here shows how a general school message would work.</p><DemoLink slug={slug} to="admissions">Explore admissions</DemoLink></div><LocalEnquiry mode="message" choices={["General school question","Campus access","School life","Calendar and events"]}/></div></section>
    <DemoFaq items={school.faq}/>
  </>;
  const programme=programmes.find(item=>path==="academics/"+item.id);
  if(!programme) return null;
  return <>
    <DemoTitle slug={slug} label={programme.ages} title={programme.name} copy={programme.intro}><DemoLink slug={slug} to="admissions">Admission enquiry</DemoLink></DemoTitle>
    <section className="demo-section school-paper"><div className="demo-wrap demo-split"><DemoPhoto image={programme.image} priority className="detail-photo"/><div><p className="demo-kicker">Curriculum</p><h2 data-demo-lift>What students explore.</h2><ul className="demo-bullets">{programme.subjects.map(subject=><li key={subject}>{subject}</li>)}</ul></div></div></section>
    <section className="demo-section"><div className="demo-wrap demo-split"><div><p className="demo-kicker">Sample project</p><h2 data-demo-lift>Inquiry in practice.</h2></div><div><p>{programme.practice}</p><DemoTextLink slug={slug} to="academics">All programmes</DemoTextLink></div></div></section>
  </>;
}

