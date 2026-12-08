"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export function PortfolioMotion({children}: {children: ReactNode}) {
  const root = useRef<HTMLDivElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();
  const route = useRef(pathname);

  useEffect(() => {
    if (route.current !== "/" || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("sk-intro")) return;
    } catch {
      // A storage restriction does not prevent the page from opening.
    }
    const overlay = curtain.current;
    const counter = count.current;
    if (!overlay || !counter) return;
    const hero = root.current?.querySelector<HTMLElement>(".studio-hero");
    delete overlay.dataset.ready;
    overlay.hidden = false;
    const progress = {value:0};
    const initial = gsap.timeline();
    const exit = gsap.timeline({paused:true, onComplete:()=> {overlay.hidden = true;}});
    const render = () => {
      counter.textContent = `${Math.round(progress.value).toString().padStart(2,"0")}%`;
      overlay.style.setProperty("--progress", String(progress.value / 100));
    };
    let completed = 1;
    function advance() {
      gsap.to(progress,{value:completed / 3 * 100,duration:.13,onUpdate:render,overwrite:true});
    }
    advance();
    initial.from(overlay.querySelectorAll(".intro-letter"), {yPercent:112, stagger:.023, duration:.32, ease:"power3.out",clearProps:"transform"});
    let cancelled = false;
    let released = false;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function remember() {
      try {sessionStorage.setItem("sk-intro","played");} catch {}
    }
    function skip() {
      if (cancelled) return;
      released = true;
      remember();
      overlay!.hidden = true;
      initial.kill();
      exit.kill();
      gsap.killTweensOf(progress);
      overlay!.dataset.ready = "true";
      overlay!.dispatchEvent(new Event("intro-release"));
      gsap.set(hero?.querySelectorAll(".hero-letter, .hero-profile, .hero-orbit") ?? [],{clearProps:"all"});
    }
    function release() {
      if (cancelled || released) return;
      released = true;
      remember();
      gsap.killTweensOf(progress);
      overlay!.dataset.ready = "true";
      overlay!.dispatchEvent(new Event("intro-release"));
      exit.to(progress,{value:100,duration:.14,onUpdate:render})
        .to(overlay,{yPercent:-102,duration:.62,ease:"power4.inOut"})
        .play();
    }
    reduced.addEventListener("change",skip);
    overlay.addEventListener("focusin",skip);
    const onKey = (event: KeyboardEvent) => {if(event.key === "Tab" || event.key === "Escape") skip();};
    window.addEventListener("keydown",onKey);
    const cutoff = window.setTimeout(release,1300);
    function ready() {
      if (cancelled || released) return;
      completed++;
      advance();
    }
    const font = document.fonts.load('800 40px "Barlow Condensed"').finally(ready);
    const portrait = hero?.querySelector<HTMLImageElement>(".hero-orbit img");
    let firstPaint = 0;
    const layout = new Promise<void>(resolve=>{firstPaint = requestAnimationFrame(()=>resolve());});
    const graphic = Promise.allSettled([layout, portrait?.decode()]).then(ready);
    void Promise.allSettled([font,graphic]).then(release);
    return () => {
      cancelled = true;
      window.clearTimeout(cutoff);
      cancelAnimationFrame(firstPaint);
      window.removeEventListener("keydown",onKey);
      reduced.removeEventListener("change",skip);
      overlay.removeEventListener("focusin",skip);
      initial.kill();
      exit.kill();
      gsap.killTweensOf(progress);
      overlay.hidden = true;
      gsap.set(overlay,{clearProps:"transform"});
    };
  },[]);

  useEffect(() => {
    const scope = root.current;
    if (!scope) return;
    const media = gsap.matchMedia();
    let frame = 0;

    // Let the incoming App Router segment mount before measuring it.
    frame = requestAnimationFrame(() => {
      media.add({
        motion:"(prefers-reduced-motion: no-preference)",
        desktop:"(min-width: 1080px) and (pointer: fine) and (hover: hover)",
      }, (context) => {
        if (!context.conditions?.motion) return;
        const cleanups: (() => void)[] = [];
        const scoped = gsap.context(() => {
          const hero = scope.querySelector<HTMLElement>(".studio-hero");
          if (hero) {
            const intro = curtain.current;
            const waitForIntro = intro && !intro.hidden && !intro.dataset.ready;
            const heroTimeline = gsap.timeline({paused:!!waitForIntro,delay:waitForIntro ? .19 : 0});
            heroTimeline.from(hero.querySelectorAll(".hero-letter"),{yPercent:112,rotate:6,duration:.76,stagger:{amount:.31,from:"start"},ease:"power4.out"})
              .from(hero.querySelectorAll(".hero-profile"),{y:16,autoAlpha:0,duration:.43,stagger:.09},.38)
              .from(hero.querySelectorAll(".hero-orbit"),{clipPath:"inset(0 0 100% 0)",duration:.93,ease:"power4.inOut"},.06);
            if (waitForIntro) {
              const run = () => heroTimeline.play();
              intro.addEventListener("intro-release",run,{once:true});
              cleanups.push(() => intro.removeEventListener("intro-release",run));
            }
            const rings = hero.querySelector(".orbit-core");
            if (rings) {
              gsap.to(rings,{rotate:360,duration:70,repeat:-1,ease:"none",scrollTrigger:{trigger:hero,start:"top bottom",end:"bottom top",toggleActions:"play pause resume pause"}});
              gsap.to(".orbit-scan",{rotate:360,duration:13,repeat:-1,ease:"none",scrollTrigger:{trigger:hero,start:"top bottom",end:"bottom top",toggleActions:"play pause resume pause"}});
            }
          }
          scope.querySelectorAll("[data-kinetic]").forEach(element => {
            gsap.from(element.querySelectorAll(".kinetic-word"),{yPercent:103,rotate:3,duration:.82,stagger:.065,ease:"power4.out",
              scrollTrigger:{trigger:element,start:"top 96%",once:true}});
          });
          scope.querySelectorAll("[data-parallax]").forEach(element => {
            gsap.fromTo(element,{yPercent:-2},{yPercent:2,ease:"none",scrollTrigger:{trigger:element,start:"top bottom",end:"bottom top",scrub:true}});
          });
          const footer = scope.querySelector(".studio-footer");
          const rule = footer?.querySelector(".footer-rule");
          if (footer && rule) {
            gsap.from(rule,{scaleX:0,duration:.85,ease:"power3.out",scrollTrigger:{trigger:footer,start:"top bottom",once:true}});
          }
          const story = scope.querySelector(".about-story");
          if (story) {
            gsap.from(story.querySelectorAll(".story-word"),{color:"#756858",stagger:.047,
              scrollTrigger:{trigger:story,start:"top 75%",end:"bottom 48%",scrub:.5}});
          }

          if (context.conditions?.desktop) {
            const smooth = new Lenis({lerp:.11, smoothWheel:true, stopInertiaOnNavigate:true});
            const tick = (time:number) => smooth.raf(time * 1000);
            smooth.on("scroll",ScrollTrigger.update);
            gsap.ticker.add(tick);
            cleanups.push(() => {gsap.ticker.remove(tick); smooth.destroy();});

            const gallery = scope.querySelector<HTMLElement>(".gallery-stage");
            const track = gallery?.querySelector<HTMLElement>(".gallery-track");
            const galleryScroll = gallery?.parentElement;
            if (gallery && track && galleryScroll) {
              gallery.classList.add("is-choreographed");
              const distance = () => Math.max(0,track.scrollWidth - gallery.clientWidth);
              if (distance() > 0) {
                galleryScroll.classList.add("is-pinned");
                const sizeGallery = () => galleryScroll.style.setProperty("--gallery-height",(gallery.offsetHeight + distance())+"px");
                sizeGallery();
                const progress = gallery.querySelector(".gallery-meter span");
                const movement = gsap.to(track,{x:()=>-distance(),ease:"none",scrollTrigger:{trigger:galleryScroll,start:"top 88px",end:()=>`+=${distance()}`,
                  scrub:.45,invalidateOnRefresh:true,onRefreshInit:sizeGallery,onUpdate:self=>{
                    if (progress instanceof HTMLElement) progress.style.transform="scaleX("+(.15 + self.progress * .85)+")";
                  }}});
                track.querySelectorAll(".project-card:nth-child(n+2)").forEach(card=>{
                  const image = card.querySelector(".project-window img");
                  if (image) gsap.fromTo(image,{scale:1.16},{scale:1,ease:"none",scrollTrigger:{
                    trigger:card,containerAnimation:movement,horizontal:true,start:"left right",end:"left 24%",scrub:true,
                  }});
                });
                const moveFocus = (event: FocusEvent) => {
                  const target = event.target;
                  if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
                  const card = target.closest<HTMLElement>(".project-card");
                  const trigger = movement.scrollTrigger;
                  if (!card || !trigger || !distance()) return;
                  const offset = (card.offsetLeft + card.offsetWidth / 2 - gallery.clientWidth / 2) / distance();
                  smooth.scrollTo(trigger.start + (trigger.end - trigger.start) * gsap.utils.clamp(0,1,offset),{immediate:true});
                };
                track.addEventListener("focusin",moveFocus);
                cleanups.push(() => {
                  track.removeEventListener("focusin",moveFocus);
                  galleryScroll.classList.remove("is-pinned");
                  galleryScroll.style.removeProperty("--gallery-height");
                  if (progress instanceof HTMLElement) progress.style.removeProperty("transform");
                });
              }
              cleanups.push(() => gallery.classList.remove("is-choreographed"));
            }

            if (hero) {
              const ambient = hero.querySelector<HTMLElement>(".hero-ambient");
              const orbit = hero.querySelector<HTMLElement>(".hero-orbit");
              if (ambient && orbit) {
                const x = gsap.quickTo(ambient,"x",{duration:.7,ease:"power3.out"});
                const y = gsap.quickTo(ambient,"y",{duration:.7,ease:"power3.out"});
                const tiltX = gsap.quickTo(orbit,"rotationX",{duration:.65,ease:"power3.out"});
                const tiltY = gsap.quickTo(orbit,"rotationY",{duration:.65,ease:"power3.out"});
                const move = (event: PointerEvent) => {
                  if (event.pointerType !== "mouse") return;
                  const rect=hero.getBoundingClientRect();
                  const dx=(event.clientX - rect.left) / rect.width - .5;
                  const dy=(event.clientY - rect.top) / rect.height - .5;
                  x(dx * 470); y(dy * 310); tiltX(dy * -8); tiltY(dx * 11);
                };
                const reset = () => {x(0); y(0); tiltX(0); tiltY(0);};
                hero.addEventListener("pointermove",move);
                hero.addEventListener("pointerleave",reset);
                cleanups.push(() => {hero.removeEventListener("pointermove",move); hero.removeEventListener("pointerleave",reset);});
              }
            }
            scope.querySelectorAll<HTMLElement>("[data-magnetic]").forEach(element => {
              const content = element.querySelector<HTMLElement>(".action-inner");
              if (!content) return;
              const x=gsap.quickTo(content,"x",{duration:.34,ease:"power3.out"});
              const y=gsap.quickTo(content,"y",{duration:.34,ease:"power3.out"});
              const move=(event:PointerEvent)=>{
                if (event.pointerType !== "mouse") return;
                const bounds=element.getBoundingClientRect();
                x((event.clientX - bounds.left - bounds.width / 2) * .23);
                y((event.clientY - bounds.top - bounds.height / 2) * .38);
              };
              const reset=()=>{x(0);y(0);};
              element.addEventListener("pointermove",move);
              element.addEventListener("pointerleave",reset);
              cleanups.push(()=>{element.removeEventListener("pointermove",move);element.removeEventListener("pointerleave",reset);});
            });
          }
        },scope);
        return () => {cleanups.forEach(clean=>clean()); scoped.revert();};
      },scope);
      ScrollTrigger.refresh();
    });
    return () => {
      cancelAnimationFrame(frame);
      media.revert();
    };
  },[pathname]);

  return <div className="portfolio" ref={root}>
    <div ref={curtain} className="intro-curtain" data-testid="intro-curtain" hidden aria-hidden="true">
      <div className="intro-center"><div className="intro-word">{Array.from("SK.dev").map((letter,index)=><span className="intro-letter" key={index}>{letter}</span>)}</div><span ref={count} className="intro-count">00%</span><div className="intro-progress" /></div>
    </div>
    {children}
  </div>;
}

