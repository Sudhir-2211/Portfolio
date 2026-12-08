"use client";
import { useState } from "react";
import { ProjectCard } from "./shared";
import type { Project } from "@/data/projects";

const filters = ["All", "Completed Work", "Website Samples"] as const;

export function ProjectLibrary({projects}: {projects: Project[]}) {
  const [filter,setFilter] = useState<(typeof filters)[number]>("All");
  const items = projects.filter(project => filter === "All" || (filter === "Website Samples" ? project.kind === "demo" : project.kind !== "demo"));
  return <>
    <h2 className="sr-only">Browse projects</h2>
    <div className="library-tools">
      <div className="filters" role="group" aria-label="Filter projects">{filters.map(label => <button key={label} type="button" aria-pressed={label === filter} onClick={() => setFilter(label)}>{label}</button>)}</div>
      <p aria-live="polite">{items.length} {items.length === 1 ? "project" : "projects"}</p>
    </div>
    {items.length ? <div className="editorial-library">{items.map((project,index) => <ProjectCard key={project.slug} project={project} number={projects.indexOf(project)+1} eager={index === 0} />)}</div> : <p className="empty-state">There are no published projects in this category yet.</p>}
  </>;
}

