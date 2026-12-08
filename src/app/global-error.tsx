"use client";
import "./globals.css";

export default function GlobalError({retry}: {retry: () => void}) {
  return <html lang="en"><body><main className="subhero"><div className="wrap"><h1>The site couldn’t load.</h1><button type="button" className="action primary" onClick={retry}>Try again</button></div></main></body></html>;
}


