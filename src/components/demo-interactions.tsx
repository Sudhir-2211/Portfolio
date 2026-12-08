"use client";

import {useEffect,useId,useRef,useState,type FormEvent,type ReactNode} from "react";
import {ArrowLeft,ArrowRight,ArrowUpRight,Check,Search} from "lucide-react";
import {properties, school, type Photo} from "@/data/samples";
import {DemoPhoto,DemoTextLink} from "./demo-shared";

type BookingMode = "appointment" | "admission" | "viewing" | "message";
const wording = {
  appointment:{label:"Care topic",schedule:"Appointment",confirm:"No appointment was booked."},
  admission:{label:"Programme",schedule:"Admissions",confirm:"No application or enquiry was submitted."},
  viewing:{label:"Property",schedule:"Site visit",confirm:"No site visit was booked."},
  message:{label:"Topic",schedule:"Message",confirm:"No message was sent."},
};

export function LocalEnquiry({mode,choices,initial=""}: {mode:BookingMode;choices:readonly string[];initial?:string}) {
  const id=useId();
  const [step,setStep]=useState<1|2|3>(1);
  const [choice,setChoice]=useState(choices.includes(initial) ? initial : "");
  const [date,setDate]=useState("");
  const [time,setTime]=useState("");
  const heading=useRef<HTMLHeadingElement>(null);
  const words=wording[mode];
  const timed=mode==="appointment" || mode==="viewing";
  function move(next:1|2|3) {
    setStep(next);
    requestAnimationFrame(()=>heading.current?.focus());
  }
  function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const today=new Date();
    today.setHours(0,0,0,0);
    if (step===1 && timed && new Date(date+"T00:00:00")<today) {
      const dateInput=event.currentTarget.querySelector<HTMLInputElement>("input[type=date]");
      dateInput?.setCustomValidity("Choose today or a future date.");
      dateInput?.reportValidity();
      return;
    }
    if (step===1 && choices.includes(choice)) move(2);
    else if (step===2) move(3);
  }
  return <div className="demo-form-wrap">
    <div className="demo-form-progress" aria-label={`Step ${step} of 3`}><span data-done={step>=1}>01</span><span data-done={step>=2}>02</span><span data-done={step>=3}>03</span></div>
    <form className="demo-form" onSubmit={submit} autoComplete="off">
      <h3 tabIndex={-1} ref={heading}>{step===1 ? words.schedule+" details" : step===2 ? "Example contact details" : "Preview complete"}</h3>
      <p className="demo-form-note">Demonstration only. Use fictional details. Information stays on this page.</p>
      {step===1 && <div className="demo-form-fields" key="options">
        <label htmlFor={id+"-choice"}>{words.label}</label><select id={id+"-choice"} value={choice} onChange={event=>setChoice(event.target.value)} required><option value="">Choose an option</option>{choices.map(name=><option key={name}>{name}</option>)}</select>
        {timed && <div className="demo-date-grid"><div><label htmlFor={id+"-date"}>Preferred date</label><input id={id+"-date"} type="date" value={date} onChange={event=>{event.currentTarget.setCustomValidity("");setDate(event.target.value);}} required/></div>
          <div><label htmlFor={id+"-time"}>Example time</label><select id={id+"-time"} value={time} onChange={event=>setTime(event.target.value)} required><option value="">Select a time</option>{["09:30","11:00","14:30","16:00"].map(slot=><option key={slot}>{slot}</option>)}</select></div></div>}
        <button className="demo-button" type="submit">Continue <ArrowRight size={16} aria-hidden="true"/></button>
      </div>}
      {step===2 && <div className="demo-form-fields" key="details">
        <p><strong>{choice}</strong>{timed ? ` · ${date} at ${time}` : ""}</p>
        <label htmlFor={id+"-name"}>Example name</label><input id={id+"-name"} placeholder="Alex Sample" required maxLength={80}/>
        <label htmlFor={id+"-email"}>Example email</label><input id={id+"-email"} placeholder="alex@example.com" type="email" required maxLength={120}/>
        {!timed && <><label htmlFor={id+"-note"}>Example question <span>(optional)</span></label><textarea id={id+"-note"} rows={3} maxLength={500}/></>}
        <div className="demo-form-actions"><button type="button" className="demo-button demo-outline" onClick={()=>move(1)}>Back</button><button className="demo-button" type="submit">Preview {mode==="viewing" ? "site visit" : words.schedule.toLowerCase()} <ArrowUpRight size={16} aria-hidden="true"/></button></div>
      </div>}
      {step===3 && <div className="demo-form-fields" key="confirmation"><p className="demo-result" role="status"><Check size={19} aria-hidden="true"/> <span>Demo result: <strong>{choice}</strong>{timed ? ` on ${date} at ${time}` : ""}. {words.confirm}</span></p>
        <button type="button" className="demo-button demo-outline" onClick={()=>{setChoice(initial);setDate("");setTime("");move(1);}}>Start over</button>
      </div>}
    </form>
  </div>;
}

export function VisualGallery({images,label}: {images:readonly Photo[];label:string}) {
  const [index,setIndex]=useState(0);
  const change=(delta:number)=>setIndex(current=>(current+delta+images.length)%images.length);
  const image=images[index];
  return <div className="demo-gallery" data-live-gallery role="group" aria-label={label}>
    <figure><DemoPhoto image={image} key={image.src}/><figcaption aria-live="polite"><span>{image.alt}</span><span>{index+1} / {images.length}</span></figcaption></figure>
    <div className="demo-gallery-tools"><button type="button" aria-label="Previous photo" onClick={()=>change(-1)}><ArrowLeft size={19}/></button><div className="demo-gallery-thumbs">{images.map((item,i)=><button type="button" key={item.src} aria-label={`Show photo ${i+1}`} aria-pressed={i===index} onClick={()=>setIndex(i)}><DemoPhoto image={item}/></button>)}</div><button type="button" aria-label="Next photo" onClick={()=>change(1)}><ArrowRight size={19}/></button></div>
  </div>;
}

export function SmileCompare() {
  const [position,setPosition]=useState(51);
  const id=useId();
  return <figure className="smile-compare">
    <div className="compare-visual" aria-hidden="true">
      {[false,true].map(after=><div key={String(after)} className={`compare-layer ${after ? "compare-after" : "compare-before"}`} style={after ? {clipPath:`inset(0 0 0 ${position}%)`} : undefined}>
        <div className="compare-mouth"><div>{Array.from({length:8},(_,i)=><i key={i}/>)}</div><div>{Array.from({length:8},(_,i)=><i key={i}/>)}</div></div>
        <span>{after ? "After illustration" : "Before illustration"}</span>
      </div>)}
      <span className="compare-marker" style={{left:position+"%"}}/>
    </div>
    <label htmlFor={id}>Compare the illustrative smiles</label><input id={id} type="range" min={0} max={100} value={position} onChange={event=>setPosition(Number(event.target.value))}/>
    <figcaption>Original illustrations. The comparison does not show a patient or predict a treatment result.</figcaption>
  </figure>;
}

export function CampusGuide() {
  const [index,setIndex]=useState(0);
  const facility=school.facilities[index];
  return <div className="campus-guide" data-live-gallery>
    <div className="campus-choices" role="group" aria-label="Campus spaces">
      {school.facilities.map((item,i)=><button type="button" key={item.title} aria-pressed={i===index} onClick={()=>setIndex(i)}><span>0{i+1}</span>{item.title}<ArrowRight size={16} aria-hidden="true"/></button>)}
    </div>
    <div className="campus-display" aria-live="polite" key={facility.title}><DemoPhoto image={facility.image}/><div><h3>{facility.title}</h3><p>{facility.copy}</p></div></div>
  </div>;
}

export function EventCalendar() {
  const [month,setMonth]=useState("All months");
  const months=Array.from(new Set(school.events.map(item=>item.month)));
  const events=school.events.filter(item=>month==="All months" || item.month===month);
  return <div className="event-calendar">
    <label>Calendar month<select value={month} onChange={event=>setMonth(event.target.value)}>{["All months",...months].map(item=><option key={item}>{item}</option>)}</select></label>
    <p className="demo-kicker" aria-live="polite">{events.length} sample {events.length===1 ? "event" : "events"}</p>
    {events.map(item=><details key={item.name}><summary><span className="event-date"><strong>{item.day}</strong>{item.month}</span><span><small>{item.category}</small><strong>{item.name}</strong></span><ArrowUpRight size={20} aria-hidden="true"/></summary><p>{item.copy}</p></details>)}
  </div>;
}

const defaultFilters={query:"",location:"All locations",type:"All types",intent:"Buy or rent"};
export function PropertyCatalogue() {
  const filterId=useId();
  const [filters,setFilters]=useState(defaultFilters);
  const update=(key:keyof typeof filters,value:string)=>setFilters(old=>({...old,[key]:value}));
  const listings=properties.filter(item=>{
    const searchable=[item.name,item.location,item.type,item.tag,item.intro,...item.amenities].join(" ").toLowerCase();
    return searchable.includes(filters.query.trim().toLowerCase()) &&
      (filters.location===defaultFilters.location || item.location===filters.location) &&
      (filters.type===defaultFilters.type || item.type===filters.type) &&
      (filters.intent===defaultFilters.intent || item.intent===filters.intent);
  });
  return <div className="estate-directory">
    <div className="property-filters">
      <div><label htmlFor={filterId+"-query"}>Search properties</label><span className="property-search"><Search size={18} aria-hidden="true"/><input id={filterId+"-query"} type="search" value={filters.query} onChange={event=>update("query",event.target.value)} placeholder="Try pool, loft or Cedar Coast"/></span></div>
      <div><label htmlFor={filterId+"-location"}>Location</label><select id={filterId+"-location"} value={filters.location} onChange={event=>update("location",event.target.value)}>{[defaultFilters.location,...new Set(properties.map(item=>item.location))].map(item=><option key={item}>{item}</option>)}</select></div>
      <div><label htmlFor={filterId+"-type"}>Property type</label><select id={filterId+"-type"} value={filters.type} onChange={event=>update("type",event.target.value)}>{[defaultFilters.type,...new Set(properties.map(item=>item.type))].map(item=><option key={item}>{item}</option>)}</select></div>
      <div><label htmlFor={filterId+"-intent"}>Listing type</label><select id={filterId+"-intent"} value={filters.intent} onChange={event=>update("intent",event.target.value)}>{[defaultFilters.intent,"Buy","Rent"].map(item=><option key={item}>{item}</option>)}</select></div>
    </div>
    <div className="directory-count"><p aria-live="polite">{listings.length} {listings.length===1 ? "property" : "properties"}</p><button type="button" onClick={()=>setFilters(defaultFilters)}>Clear filters</button></div>
    <div className="property-grid">{listings.map(item=><article className="property-card" key={item.id}>
      <DemoPhoto image={item.photos[0]}/><p className="demo-kicker">{item.location} · {item.intent}</p><h2>{item.name}</h2><p>{item.type} · {item.beds} bedrooms · {item.area}</p><DemoTextLink slug="stillwell-properties" to={"properties/"+item.id}>Explore {item.name}</DemoTextLink>
    </article>)}</div>
    {!listings.length && <p className="demo-empty">No properties match these filters.</p>}
  </div>;
}

export function PropertyRail({children}: {children:ReactNode}) {
  const track=useRef<HTMLDivElement>(null);
  const id=useId();
  const [edges,setEdges]=useState({first:true,last:true});
  function updateEdges(){
    const element=track.current;
    if(element) setEdges({
      first:element.scrollLeft<2,
      last:element.scrollLeft+element.clientWidth>=element.scrollWidth-2,
    });
  }
  useEffect(()=>{
    const element=track.current;
    if(!element) return;
    const observer=new ResizeObserver(updateEdges);
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);
  function move(direction:number){
    const element=track.current;
    const tile=element?.firstElementChild;
    if(!element || !tile) return;
    const gap=parseFloat(getComputedStyle(element).gap)||0;
    element.scrollBy({left:(tile.getBoundingClientRect().width+gap)*direction,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  }
  return <div className="property-showcase"><div className="property-rail-controls"><button type="button" aria-label="Previous featured property" aria-controls={id} onClick={()=>move(-1)} disabled={edges.first}><ArrowLeft size={19}/></button><button type="button" aria-label="Next featured property" aria-controls={id} onClick={()=>move(1)} disabled={edges.last}><ArrowRight size={19}/></button></div><div className="property-rail" ref={track} onScroll={updateEdges} id={id}>{children}</div></div>;
}

export function FloorPlan({rooms}: {rooms:readonly string[]}) {
  const [room,setRoom]=useState("");
  return <figure className="estate-floor-plan">
    <div className="floor-plan-rooms" role="group" aria-label="Illustrative floor plan rooms">
      {rooms.map((name,index)=><button key={name} type="button" aria-pressed={name===room} onClick={()=>setRoom(name)}><span aria-hidden="true">0{index+1}</span>{name}</button>)}
    </div>
    <figcaption aria-live="polite">{room ? room+" selected on the illustrative plan." : "Choose a labelled room to highlight it."}</figcaption>
  </figure>;
}

