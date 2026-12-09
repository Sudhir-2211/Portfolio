"use client";

import {useState} from "react";
import {Share2} from "lucide-react";

export function ShareArticle({title, path}: {title: string; path: string}) {
  const [message, setMessage] = useState("");
  return <div className="blog-share"><button className="button secondary" type="button" onClick={async () => {
    const url = new URL(path, window.location.origin).href;
    try {
      if (navigator.share) await navigator.share({title, url});
      else {
        await navigator.clipboard.writeText(url);
        setMessage("Link copied.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setMessage(url);
    }
  }}><Share2 size={15} aria-hidden="true"/> Share</button>{message && <span role="status">{message}</span>}</div>;
}
