"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ProjectPreview({href,title,kind,children}: {href:string;title:string;kind:string;children:ReactNode}) {
  const link = useRef<HTMLAnchorElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = link.current;
    const cursor = badge.current;
    if (!element || !cursor) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)",()=>{
      const image=element.querySelector(".project-window");
      if (image && !element.closest(".gallery-track")) {
        gsap.from(image,{clipPath:"inset(12% 9% 14% 9%)",scale:1.075,duration:.95,ease:"power3.out",
          scrollTrigger:{trigger:element,start:"top 94%",once:true}});
      }
      const label = element.previousElementSibling;
      if (label?.classList.contains("project-index")) {
        gsap.from(label.children,{yPercent:100,stagger:.085,duration:.56,ease:"power3.out",
          scrollTrigger:{trigger:element,start:"top 103%",once:true}});
      }
    },element);
    media.add("(min-width: 1080px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",()=>{
      const x=gsap.quickTo(cursor,"x",{duration:.27,ease:"power3.out"});
      const y=gsap.quickTo(cursor,"y",{duration:.27,ease:"power3.out"});
      const move=(event:PointerEvent)=>{
        if (event.pointerType !== "mouse") return;
        const rect=element.getBoundingClientRect();
        x(gsap.utils.clamp(49,rect.width-49,event.clientX-rect.left));
        y(gsap.utils.clamp(49,rect.height-49,event.clientY-rect.top));
      };
      element.addEventListener("pointermove",move);
      return ()=>element.removeEventListener("pointermove",move);
    },element);
    return ()=>media.revert();
  },[]);
  return <Link ref={link} href={href} className={`project-visual ${kind}`} aria-label={`View ${title} case study`} tabIndex={-1}>
    {children}<span ref={badge} className="project-pointer" aria-hidden="true"><span><ArrowUpRight size={25} /></span></span>
  </Link>;
}

