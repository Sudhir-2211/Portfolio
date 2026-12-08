export const sampleSites = {
  "daylight-dental": { name:"Daylight Dental", theme:"dental", category:"Dental practice", nav:[["Treatments","treatments"],["Our clinic","clinic"],["Care journal","journal"],["Contact","contact"]], action:["Book a visit","appointments"] },
  "fieldnote-academy": { name:"Fieldnote Academy", theme:"school", category:"Independent day school", nav:[["About","about"],["Academics","academics"],["Campus","campus"],["School life","school-life"],["Contact","contact"]], action:["Admissions","admissions"] },
  "stillwell-properties": { name:"Stillwell Properties", theme:"estate", category:"Residential property", nav:[["Properties","properties"],["About","about"],["Contact","contact"]], action:["Plan a viewing","contact#viewings"] },
} as const;

export type SampleSlug = keyof typeof sampleSites;
export const sampleHref = (slug:SampleSlug, path="") => `/samples/${slug}${path ? "/" + path : ""}`;
export const photo = (id:string,alt:string) => ({src:`/images/samples/${id}.webp`,alt});
export type Photo = ReturnType<typeof photo>;

export const dental = {
  studio:photo("dental-studio","An airy dental suite with two treatment chairs"),
  planning:photo("dental-care","A patient and dental professional reviewing a scan on screen"),
  examination:photo("dental","An illustrative close-up of a dental examination"),
  team:[
    {name:"Dr. Morgan Vale",role:"General and restorative care",initials:"MV",copy:"Morgan’s consultations centre on listening, explaining findings in plain language and agreeing on the next step together."},
    {name:"Dr. Leena Hart",role:"Orthodontic care",initials:"LH",copy:"Leena’s visits focus on bite, alignment and the routine that would fit into a patient’s everyday life."},
    {name:"Dr. Asha Ellison",role:"Cosmetic and implant consultations",initials:"AE",copy:"Asha’s consultations explore the patient’s priorities and explain how treatment options differ in scope and follow-up."},
  ],
  journey:[
    ["Tell us what matters","Start with a conversation about your priorities, comfort and past experiences."],
    ["Understand your options","The clinician explains the assessment and talks through suitable options, costs and timing."],
    ["Decide at your pace","Review the plan and ask questions before scheduling care."],
    ["Know what comes next","Leave with an explanation of follow-up and a point of contact for questions."],
  ],
  faq:[
    ["Can I book a first visit without choosing treatment?","Yes. An initial consultation is a starting point if you are unsure which service fits."],
    ["What if I feel anxious about a visit?","The example journey starts with time to talk. A clinician would discuss ways to make the visit more comfortable."],
    ["How are treatment costs decided?","The cost depends on the assessment and agreed plan. This concept contains no live pricing or appointments."],
    ["Can I use the appointment form with real patient information?","Use fictional details. The demonstration does not collect or transmit a booking."],
  ],
} as const;

export const treatments = [
  {id:"dental-implants",name:"Dental implants",group:"Restorative care",intro:"Explore options for replacing a missing tooth or supporting a restoration.",detail:"An implant consultation looks at the space, your oral health and the kind of restoration you are considering. The sample journey shows how a clinician might explain available approaches and follow-up.",steps:["Discuss the tooth or teeth you want to replace","Review oral health and any imaging a clinician considers necessary","Compare available options and the follow-up they require"],image:dental.planning},
  {id:"orthodontics",name:"Orthodontics",group:"Alignment",intro:"A consultation for teeth alignment, bite and day-to-day comfort.",detail:"Orthodontic planning starts by understanding how the teeth sit together and what you hope will change. An assessment can explore whether aligners, braces, or a different next step are appropriate.",steps:["Talk through alignment concerns","Review bite, space and treatment options","Discuss appointments, home care and retention"],image:dental.studio},
  {id:"cosmetic-dentistry",name:"Cosmetic dentistry",group:"Smile design",intro:"Discuss colour, shape and the changes you would like to understand.",detail:"A cosmetic consultation starts with your preferences and the health of the teeth involved. An individual plan might compare whitening, bonding or other options and explain how results and maintenance can vary.",steps:["Describe the change you are considering","Compare effects, trade-offs and maintenance","Review the plan before making a decision"],image:dental.planning},
  {id:"general-dentistry",name:"General dentistry",group:"Everyday care",intro:"Check-ups, preventive care and conversations about restorative options.",detail:"A general visit gives you space to raise a new concern or plan ongoing care. The clinician would explain what they see and which follow-up, if any, makes sense for you.",steps:["Review your reasons for visiting","Discuss the findings of an examination","Agree on preventive care or a follow-up"],image:dental.examination},
];

export const articles = [
  {id:"first-visit",title:"Questions to bring to a first visit",tag:"Preparing for care",intro:"A first appointment is a chance to understand your options.",body:[["Before you arrive","Write down the main reason for your visit and anything that makes appointments difficult for you."],["During the visit","Ask what the clinician observed, which options you have and what follow-up each option would involve."],["Before deciding","It is reasonable to ask for a written plan and time to review it."]]},
  {id:"treatment-plan",title:"Reading a treatment plan",tag:"Making decisions",intro:"What to look for when comparing the choices in front of you.",body:[["Start with the goal","Check whether the plan explains what the proposed care is intended to address."],["Compare the practical details","Ask about the number of visits, alternatives, expected costs and how aftercare would work."],["Follow up with your clinician","If any part of a plan is unclear, ask the person who assessed you to explain it in your own terms."]]},
  {id:"daily-oral-care",title:"Building a daily oral-care routine",tag:"Everyday prevention",intro:"Small, repeatable habits make it easier to care for your teeth between appointments.",body:[["Brush gently","Use a soft toothbrush and fluoride toothpaste. Brush twice a day and take time to reach the inside, outside and chewing surfaces."],["Clean where a brush cannot reach","Clean between teeth each day. A dental professional can help you choose a tool that fits the spaces between your teeth and is comfortable to use."],["Ask about your own routine","Bring questions about brushes, toothpaste or cleaning around dental work to your next visit."]],source:"https://www.mouthhealthy.org/all-topics-a-z/brushing-your-teeth"},
];

export const school = {
  campus:photo("school-campus","Illustrative school building behind a green lawn"),
  class:photo("school","Students and a teacher in a classroom discussion"),
  facilities:[
    {title:"Learning commons",copy:"Independent reading, research sessions and small-group discussion share a flexible library space.",image:photo("school-library","Library shelves filled with books")},
    {title:"Science laboratories",copy:"Practical lessons give students room to investigate a question, compare evidence and report what they find.",image:photo("school-lab","Glass laboratory equipment set out for an experiment")},
    {title:"Sports & movement",copy:"Court sessions and team activities give students practice in collaboration, movement and fair play.",image:photo("school-sport","Basketball falling through an indoor hoop")},
    {title:"Classrooms & studios",copy:"Rooms can shift between a class conversation, independent work and project teams.",image:photo("school-class","Desks in a school classroom")},
  ],
  events:[
    {name:"Campus open morning",month:"September",day:"12",category:"Admissions",copy:"A sample tour of the campus, a classroom visit and time for questions with admissions."},
    {name:"Inquiry exhibition",month:"October",day:"23",category:"Academics",copy:"Students present example investigations and share what changed as they tested their ideas."},
    {name:"Inter-house games",month:"November",day:"14",category:"Campus life",copy:"An example day of team games, skills workshops and mixed-age activities."},
    {name:"Arts on the lawn",month:"February",day:"06",category:"Campus life",copy:"A sample programme of student performances, installations and workshop demonstrations."},
  ],
  terms:[
    ["Term one","August–November","Orientation, classroom inquiry and the first family conferences."],
    ["Term two","December–February","Research checkpoints, arts workshops and interdisciplinary projects."],
    ["Term three","March–May","Programme reflections, final exhibitions and transition planning."],
  ],
  faculty:[
    ["Maya Iyer","Principal","Maya’s role in this concept is to guide the school’s approach to inquiry and student well-being."],
    ["Rohan Ellis","Primary learning lead","Rohan’s example programme builds confidence through stories, making and discussion."],
    ["Nila Sen","Middle years learning lead","Nila develops sample interdisciplinary projects across science and humanities."],
    ["Amara Thomas","Senior programme lead","Amara’s example team helps older students plan independent study and prepare for their next steps."],
  ],
  faq:[
    ["Can families visit before applying?","The example process begins with an optional campus visit before a family submits an application."],
    ["What is the sample curriculum?","The site presents a fictional inquiry-led programme across primary, middle and senior years. It does not claim affiliation with a curriculum board."],
    ["How do I know which programme to enquire about?","Read the programme ages and select the closest fit on the admissions form. An actual school would confirm placement individually."],
    ["Is the calendar a real schedule?","The dates illustrate the school experience and do not represent actual events."],
  ],
} as const;
export const programmes = [
  {id:"primary",name:"Primary years",ages:"Ages 5–10",intro:"Learning through stories, questions and making.",subjects:["Language and literacy","Foundations of mathematics","Discovery and science","Creative arts and movement"],practice:"Students might document the school garden with drawings, measurements and a short story, then share what they noticed.",image:school.class},
  {id:"middle-years",name:"Middle years",ages:"Ages 11–14",intro:"Connecting ideas across subjects and perspectives.",subjects:["Languages and communication","Mathematics and sciences","Humanities and design","Arts and physical education"],practice:"A sample project asks students to map journeys across campus, analyse travel patterns and propose a more accessible route.",image:school.facilities[1].image},
  {id:"senior-years",name:"Senior years",ages:"Ages 15–18",intro:"Independent study, deeper subject choices and preparation for what follows.",subjects:["Advanced subject pathways","Research and writing","Community projects","Career and higher education guidance"],practice:"Students plan and defend an independent investigation, keeping a record of how their evidence shaped their conclusions.",image:school.facilities[0].image},
];

export const properties = [
  {id:"courtyard-house",name:"The Courtyard House",type:"House",intent:"Buy",location:"Cedar Coast",area:"325 m²",beds:4,baths:3,tag:"Coastal collection",intro:"A light-filled courtyard home arranged around a pool terrace and sheltered outdoor rooms.",amenities:["Private pool","Covered terrace","Guest suite","Two parking spaces"],neighbourhood:"The fictional Cedar Coast district pairs walking paths, a small produce market and a shoreline park with quiet residential streets.",rooms:["Garden terrace","Living / dining","Kitchen","Primary suite","Guest room","Entry"],photos:[photo("estate","White modern house overlooking a pool"),photo("estate-living","Illustrative dining area with tall windows"),photo("estate-interior","Illustrative bedroom with a seating area")]},
  {id:"juniper-row",name:"Juniper Row",type:"Townhouse",intent:"Buy",location:"Westbank",area:"218 m²",beds:3,baths:3,tag:"Courtyard collection",intro:"A contemporary row house with a private patio and generous communal spaces.",amenities:["Private courtyard","Study nook","Landscaped approach","Covered parking"],neighbourhood:"The fictional Westbank district has a set of tree-lined streets, a weekend market and a green corridor for walking.",rooms:["Patio","Living room","Kitchen / dining","Bedrooms","Study","Entry"],photos:[photo("townhouse","Modern home with a timber-clad façade"),photo("estate-kitchen","Illustrative open-plan family living space"),photo("estate-living","Illustrative dining room and stairs")]},
  {id:"linen-loft",name:"The Linen Loft",type:"Apartment",intent:"Rent",location:"Old Mill",area:"146 m²",beds:2,baths:2,tag:"City collection",intro:"An open-plan apartment with generous windows and a quieter bedroom wing.",amenities:["Open-plan living","Shared landscaped court","Storage","Secure cycle parking"],neighbourhood:"The fictional Old Mill district reimagines a warehouse quarter through pedestrian lanes, independent shops and a small waterfront trail.",rooms:["Window bay","Living / dining","Kitchen","Main bedroom","Second bedroom","Entry"],photos:[photo("apartment","Bright contemporary apartment with full-height glazing"),photo("estate-interior","Illustrative bedroom with neutral finishes"),photo("estate-kitchen","Illustrative living space with exposed beams")]},
];
export type Property = (typeof properties)[number];

export const samplePages: Record<SampleSlug,readonly string[]> = {
  "daylight-dental":["","clinic","treatments",...treatments.map(item=>"treatments/"+item.id),"journal",...articles.map(item=>"journal/"+item.id),"appointments","contact"],
  "fieldnote-academy":["","about","academics",...programmes.map(item=>"academics/"+item.id),"admissions","campus","school-life","contact"],
  "stillwell-properties":["","properties",...properties.map(item=>"properties/"+item.id),"about","contact"],
};

