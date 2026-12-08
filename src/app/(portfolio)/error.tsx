"use client";
import Link from "next/link";

export default function ErrorPage({retry}: {retry: () => void}) {
  return <section className="subhero"><div className="wrap"><p className="section-label">Something went wrong</p><h1>This page couldn’t load<span>.</span></h1><p>Try loading it again or return to the homepage.</p><div className="hero-actions"><button className="action primary" type="button" onClick={retry}>Try again</button><Link className="action secondary" href="/">Back to home</Link></div></div></section>;
}


