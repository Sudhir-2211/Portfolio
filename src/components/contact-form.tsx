"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { budgets, projectTypes, validateEnquiry, type FieldErrors, type Enquiry } from "@/lib/enquiry";
import {recordEnquirySuccess} from "./portfolio-analytics";

export function ContactForm({ available }: { available: boolean }) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<{text: string; success: boolean} | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const attempt = useRef<{id:string; body:string} | null>(null);
  const describe = (name: keyof Enquiry) => ({ "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `${name}-error` : undefined });
  const error = (name: keyof Enquiry) => errors[name] && <span id={`${name}-error`} className="field-error">{errors[name]}</span>;
  function highlight(next: FieldErrors) {
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    const {errors, values} = validateEnquiry({...Object.fromEntries(data), consent: data.get("consent") === "on"});
    setStatus(null);
    highlight(errors);
    if (Object.keys(errors).length) return;
    if (!available) {
      setStatus({text: "Your message was not sent. Online enquiries are currently unavailable.", success: false});
      return;
    }
    setPending(true);
    try {
      const body=JSON.stringify(values);
      if (attempt.current?.body!==body) attempt.current={id:crypto.randomUUID(),body};
      const response = await fetch("/api/contact", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({...values,submissionId:attempt.current.id})});
      const result = await response.json();
      if (result.errors) highlight(result.errors);
      const saved=response.ok && typeof result.id==="string";
      setStatus({text: saved || !response.ok ? result.message : "I couldn’t confirm your enquiry was saved. Please retry.", success:saved});
      if (saved) {
        recordEnquirySuccess();
        form.current?.reset();
        attempt.current=null;
      }
    } catch {
      setStatus({text: "The connection failed before I could confirm your enquiry. Please retry.", success: false});
    } finally {
      setPending(false);
    }
  }

  return <form id="project-enquiry" className="enquiry-form" ref={form} method="post" action="/api/contact" onSubmit={submit} noValidate>
    <h2>Tell me about your project</h2>
    {!available && <p className="form-notice">Online enquiries are currently unavailable. Please email me or use WhatsApp.</p>}
    <div className="form-grid" onChange={event => {
      const field = event.target as HTMLInputElement;
      const name = field.name as keyof Enquiry;
      if (errors[name]) setErrors(previous => ({...previous, [name]: undefined}));
    }}>
      <div><label htmlFor="name">Full name</label><input id="name" name="name" autoComplete="name" maxLength={100} required {...describe("name")} />{error("name")}</div>
      <div><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" maxLength={254} required {...describe("email")} />{error("email")}</div>
      <div><label htmlFor="phone">Phone with country code</label><input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={32} placeholder="+91 98765 43210" required {...describe("phone")} />{error("phone")}</div>
      <div><label htmlFor="company">Company <span>(optional)</span></label><input id="company" name="company" autoComplete="organization" maxLength={120} {...describe("company")} />{error("company")}</div>
      <div><label htmlFor="projectType">Project type</label><select id="projectType" name="projectType" required {...describe("projectType")}><option value="">Select a project type</option>{projectTypes.map(type => <option key={type}>{type}</option>)}</select>{error("projectType")}</div>
      <div className="full-field"><label htmlFor="budget">Budget range <span>(optional)</span></label><select id="budget" name="budget" {...describe("budget")}><option value="">Select a budget</option>{budgets.map(value => <option key={value}>{value}</option>)}</select>{error("budget")}</div>
      <div className="full-field"><label htmlFor="message">Project details</label><textarea id="message" name="message" rows={5} maxLength={2500} required placeholder="What would you like to build or improve?" {...describe("message")} />{error("message")}</div>
      <div hidden><label htmlFor="website">Leave this field empty</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="full-field"><label className="consent"><input type="checkbox" name="consent" required {...describe("consent")} /> <span>I consent to Sudhir storing and using my details to respond to this project enquiry.</span></label>{error("consent")}</div>
    </div>
    <button className="action primary" type="submit" disabled={pending}>{pending ? "Sending…" : available ? "Send enquiry" : "Check enquiry"} <ArrowUpRight size={17} aria-hidden="true" /></button>
    <p className={status?.success ? "form-success" : "field-error"} aria-live="polite">{status?.text}</p>
  </form>;
}

