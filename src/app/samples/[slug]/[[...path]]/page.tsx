import { notFound } from "next/navigation";
import { articles, programmes, properties, samplePages, sampleSites, treatments, type SampleSlug } from "@/data/samples";
import { DentalPage } from "@/components/demo-dental";
import { SchoolPage } from "@/components/demo-school";
import { EstatePage } from "@/components/demo-estate";

type Props={params:Promise<{slug:string;path?:string[]}>};
export const dynamicParams=false;

export function generateStaticParams(){
  return (Object.keys(samplePages) as SampleSlug[]).flatMap(slug=>samplePages[slug].map(path=>({slug,path:path ? path.split("/") : []})));
}

export async function generateMetadata({params}:Props){
  const {slug:value,path=[]}=await params;
  const slug=value as SampleSlug;
  if(!Object.hasOwn(sampleSites,slug)) return {robots:{index:false,follow:true}};
  const page=path.at(-1);
  const title=treatments.find(item=>item.id===page)?.name ?? articles.find(item=>item.id===page)?.title
    ?? programmes.find(item=>item.id===page)?.name ?? properties.find(item=>item.id===page)?.name
    ?? page?.replace(/-/g," ").replace(/^./,letter=>letter.toUpperCase());
  const site=sampleSites[slug];
  return {title:[title,site.name,"Concept Demo"].filter(Boolean).join(" — "),description:`Explore the fictional ${site.name} ${site.category.toLowerCase()} website demonstration.`,robots:{index:false,follow:true}};
}

export default async function Page({params}:Props){
  const {slug:value,path=[]}=await params;
  const slug=value as SampleSlug;
  const route=path.join("/");
  if(!Object.hasOwn(samplePages,slug) || !samplePages[slug].includes(route)) notFound();
  if(slug==="daylight-dental") return <DentalPage path={route}/>;
  if(slug==="fieldnote-academy") return <SchoolPage path={route}/>;
  return <EstatePage path={route}/>;
}

