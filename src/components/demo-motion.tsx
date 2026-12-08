"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function DemoMotion({theme,children}: {theme:string;children:ReactNode}) {
  const root=useRef<HTMLElement>(null);
  const path=usePathname();
  useEffect(()=>{
    const scope=root.current;
    if(!scope) return;
    const mm=gsap.matchMedia();
    const frame=requestAnimationFrame(()=>{
      mm.add("(prefers-reduced-motion: no-preference)",()=>{
        const hero=scope.querySelector("[data-demo-hero]");
        const copy=scope.querySelectorAll("[data-demo-hero-text]");
        if(copy.length){
          gsap.from(copy,{clipPath:"inset(0 0 100% 0)",y:theme==="school" ? 27 : 13,duration:.71,stagger:.105,ease:"power3.out",clearProps:"clipPath,transform"});
        }
        if(hero){
          const visual=hero.querySelector(".demo-photo");
          if(visual) gsap.from(visual,{clipPath:theme==="dental" ? "inset(0 0 0 23%)" : theme==="school" ? "inset(0 0 15% 0)" : "inset(6% 8% 6% 8%)",duration:1.02,ease:"power3.out",clearProps:"clipPath"});
        }
        scope.querySelectorAll<HTMLElement>("[data-demo-mask]").forEach(node=>{
          if(hero?.contains(node) || node.closest("[data-live-gallery]")) return;
          gsap.from(node,{clipPath:theme==="school" ? "inset(0 0 18% 0)" : "inset(0 10% 0 10%)",duration:.76,ease:"power3.out",clearProps:"clipPath",
            scrollTrigger:{trigger:node,start:"top 92%",once:true}});
        });
        scope.querySelectorAll("[data-demo-lift]").forEach(node=>{
          gsap.from(node,{y:theme==="school" ? 24 : 13,clipPath:"inset(0 0 24% 0)",duration:.55,ease:"power3.out",clearProps:"transform,clipPath",
            scrollTrigger:{trigger:node,start:"top 96%",once:true}});
        });
        scope.querySelectorAll("[data-demo-parallax] .demo-photo img").forEach(img=>{
          gsap.fromTo(img,{yPercent:-3},{yPercent:3,ease:"none",scrollTrigger:{trigger:img.parentElement,start:"top bottom",end:"bottom top",scrub:.36}});
        });
      },scope);
    });
    return ()=>{cancelAnimationFrame(frame);mm.revert();};
  },[path,theme]);
  return <main id="demo-main" ref={root} tabIndex={-1} className="demo-main">{children}</main>;
}

