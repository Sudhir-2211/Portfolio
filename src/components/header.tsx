"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, X } from "lucide-react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { ContactLinks } from "./contact-links";

const links = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Services", href: "/#services" },
  { label: "About", href: "/#about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export function Brand({onClick}: {onClick?:()=>void}) {
  return <Link href="/" className="brand" onClick={onClick}><span>{site.initials}<b>.</b>dev</span></Link>;
}

export function Header() {
  const path = usePathname();
  const [open,setOpen] = useState(false);
  const [hash,setHash] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const update = () => setHash(window.location.hash);
    update();
    window.addEventListener("hashchange",update);
    return () => window.removeEventListener("hashchange",update);
  },[path]);
  useEffect(() => () => {animation.current?.kill(); document.documentElement.classList.remove("menu-is-open");},[]);

  function show() {
    const dialog = modal.current;
    if (!dialog || dialog.open) return;
    animation.current?.kill();
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>(".overlay-close")?.focus();
    document.documentElement.classList.add("menu-is-open");
    setOpen(true);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    animation.current = gsap.timeline({defaults:{ease:"power4.out"}})
      .fromTo(dialog,{clipPath:"inset(0 0 100% 0)"},{clipPath:"inset(0 0 0% 0)",duration:.56,clearProps:"clipPath"})
      .fromTo(dialog.querySelectorAll(".menu-label"),{yPercent:113},{yPercent:0,duration:.63,stagger:.045,clearProps:"transform"},.14);
  }

  function close(restoreFocus = true) {
    const dialog = modal.current;
    if (!dialog?.open) return;
    animation.current?.kill();
    const finish=()=>{
      dialog.close();
      gsap.set(dialog,{clearProps:"clipPath"});
      gsap.set(dialog.querySelectorAll(".menu-label"),{clearProps:"transform"});
      setOpen(false);
      document.documentElement.classList.remove("menu-is-open");
      if (restoreFocus) button.current?.focus();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {finish();return;}
    animation.current = gsap.timeline({onComplete:finish})
      .to(dialog,{clipPath:"inset(0 0 100% 0)",duration:.31,ease:"power3.in"});
  }

  const active = (href:string) => href.includes("#")
    ? path === "/" && href === `/${hash}`
    : href === "/" ? path === "/" && !hash : path === href || path.startsWith(`${href}/`);

  return <header className="site-header studio-nav">
    <div className="nav-shell">
      <Brand />
      <p className="nav-role">Independent creative developer<span>{site.location}</span></p>
      <div className="nav-controls"><Link href="/contact" className="nav-contact" data-analytics-event="contact_cta_click">Let’s talk <ArrowUpRight size={15} aria-hidden="true" /></Link>
        <button ref={button} className="menu-toggle" type="button" onClick={show} aria-label="Open menu" aria-expanded={open} aria-controls="site-navigation"><span>Menu</span><span className="menu-glyph" aria-hidden="true"><i /><i /></span></button>
      </div>
    </div>
    <dialog id="site-navigation" ref={modal} data-lenis-prevent className="nav-overlay" aria-label="Site menu" onCancel={event=>{event.preventDefault();close();}}>
      <div className="overlay-inner">
        <div className="overlay-top"><Brand onClick={()=>close(false)} /><button type="button" className="overlay-close" onClick={()=>close()} aria-label="Close menu">Close <X size={22} aria-hidden="true" /></button></div>
        <nav aria-label="Site navigation" className="overlay-links">{links.map(({href,label},index)=>
          <Link href={href} key={href} className={active(href) ? "active" : undefined} aria-current={active(href) ? (href.includes("#") ? "location" : "page") : undefined}
            onClick={()=>{setHash(href.includes("#") ? href.slice(1) : "");close(false);}}>
            <span className="menu-number" aria-hidden="true">{String(index+1).padStart(2,"0")}</span><span className="menu-label-wrap"><span className="menu-label">{label}</span></span><ArrowUpRight aria-hidden="true" />
          </Link>)}
        </nav>
        <div className="overlay-bottom"><span>{site.name}</span><ContactLinks compact /></div>
      </div>
    </dialog>
  </header>;
}

