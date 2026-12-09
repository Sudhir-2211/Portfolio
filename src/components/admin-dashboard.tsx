"use client";

import {useEffect,useRef,useState,type FormEvent} from "react";
import {ArrowRight,Download,LogOut,Mail,MessageCircle,Search,Trash2} from "lucide-react";
import {site} from "@/config/site";
import {enquiryPageSize,enquiryStatuses,statusLabels,type AdminEnquiry,type AdminEnquiryList,type EnquiryStatus} from "@/lib/admin-types";

const endpoint="/api/admin/enquiries";
const sessionEndpoint="/api/admin/session";
const dateFormat=new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"});
const formatDate=(value:string)=>dateFormat.format(new Date(value));
const titles:Record<EnquiryStatus,string>={new:"New",contacted:"Contacted",ongoing:"Ongoing",converted:"Converted",closed:"Closed"};

export class AdminError extends Error {
  constructor(message:string,readonly status:number){super(message);}
}

export async function load<T>(path:string,init?:RequestInit):Promise<T> {
  const response=await fetch(path,{...init,cache:"no-store"});
  const result=await response.json();
  if (!response.ok) throw new AdminError(result.message || "The request could not be completed.",response.status);
  return result as T;
}

export function Login({notice,onSuccess}: {notice:string;onSuccess:()=>void}) {
  const [pending,setPending]=useState(false);
  const [error,setError]=useState("");
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const values=new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      await load(sessionEndpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(values))});
      onSuccess();
    } catch (failure) {
      setError(failure instanceof AdminError ? failure.message : "Could not reach the sign-in service.");
    } finally {
      setPending(false);
    }
  }
  return <section className="admin-wrap admin-login">
    <p className="admin-kicker">Private workspace</p><h1>Admin sign-in</h1>
    {notice && <p className="admin-notice" role="status">{notice}</p>}
    <form className="admin-panel" onSubmit={submit} method="post" action={sessionEndpoint}>
      <label htmlFor="admin-email">Administrator email</label>
      <input id="admin-email" name="email" type="email" autoComplete="username" defaultValue={site.email} maxLength={254} required/>
      <label htmlFor="admin-password">Password</label>
      <input id="admin-password" name="password" type="password" autoComplete="current-password" maxLength={256} required/>
      <button className="admin-action primary" disabled={pending} type="submit">{pending ? "Signing in…" : "Sign in"} <ArrowRight size={16} aria-hidden="true"/></button>
      {error && <p className="admin-error" role="alert">{error}</p>}
    </form>
  </section>;
}

export function AdminDashboard() {
  const [view,setView]=useState<"opening"|"login"|"ready">("opening");
  const [list,setList]=useState<AdminEnquiryList>();
  const [detail,setDetail]=useState<AdminEnquiry>();
  const [selected,setSelected]=useState("");
  const [filters,setFilters]=useState({q:"",status:"",page:1});
  const [refresh,setRefresh]=useState(0);
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [detailLoading,setDetailLoading]=useState(false);
  const detailHeading=useRef<HTMLHeadingElement>(null);

  function failed(failure:unknown) {
    const message=failure instanceof AdminError ? failure.message : "The request could not be completed. Try again.";
    if (failure instanceof AdminError && (failure.status===401 || failure.status===403)) {
      setDetail(undefined);
      setList(undefined);
      setSelected("");
      setDetailLoading(false);
      setNotice(message);
      setView("login");
      return;
    }
    setError(message);
  }

  useEffect(()=>{
    if (view==="login") return;
    const controller=new AbortController();
    const query=new URLSearchParams({q:filters.q,status:filters.status,page:String(filters.page)});
    void load<AdminEnquiryList>(endpoint+"?"+query,{signal:controller.signal}).then(data=>{
      if (controller.signal.aborted) return;
      setList(data);
      setView(current=>current==="login" ? current : "ready");
    }).catch(failure=>{
      if (controller.signal.aborted) return;
      if (view==="opening") {
        setNotice(failure instanceof AdminError ? failure.message : "Could not reach the enquiry dashboard.");
        setView("login");
      } else {
        failed(failure);
      }
    });
    return ()=>controller.abort();
  },[filters,refresh,view]);

  useEffect(()=>{
    if (!selected || view!=="ready") return;
    const controller=new AbortController();
    void load<AdminEnquiry>(endpoint+"/"+selected,{signal:controller.signal}).then(data=>{
      if (controller.signal.aborted) return;
      setDetail(data);
      requestAnimationFrame(()=>detailHeading.current?.focus());
    }).catch(failure=>{
      if (!controller.signal.aborted) failed(failure);
    }).finally(()=>{
      if (!controller.signal.aborted) setDetailLoading(false);
    });
    return ()=>controller.abort();
  },[selected,view]);

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      await load(sessionEndpoint,{method:"DELETE"});
      setList(undefined);
      setSelected("");
      setDetail(undefined);
      setDetailLoading(false);
      setNotice("");
      setView("login");
    } catch (failure) {
      failed(failure);
    } finally {
      setBusy(false);
    }
  }

  function filter(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data=new FormData(event.currentTarget);
    setFilters({q:String(data.get("q") || "").trim(),status:String(data.get("status") || ""),page:1});
  }

  async function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detail || busy) return;
    const data=Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setNotice("");
    setError("");
    try {
      setDetail(await load<AdminEnquiry>(endpoint+"/"+detail.id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}));
      setNotice("Enquiry updated.");
      setRefresh(value=>value+1);
    } catch (failure) {
      failed(failure);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!detail || busy || !window.confirm(`Permanently delete the enquiry from ${detail.client_name}?`)) return;
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await load(endpoint+"/"+detail.id,{method:"DELETE"});
      setDetail(undefined);
      setSelected("");
      setNotice("Enquiry deleted.");
      setFilters(previous=>({...previous,page:1}));
    } catch (failure) {
      failed(failure);
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    setBusy(true);
    setError("");
    try {
      const response=await fetch(endpoint+"/export",{cache:"no-store"});
      if (!response.ok) {
        const data=await response.json();
        throw new AdminError(data.message,response.status);
      }
      const url=URL.createObjectURL(await response.blob());
      const link=document.createElement("a");
      link.href=url;
      link.download="sk-dev-enquiries.csv";
      link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    } catch (failure) {
      failed(failure);
    } finally {
      setBusy(false);
    }
  }

  if (view==="opening") return <div className="admin-wrap admin-opening" role="status">Checking administrator access…</div>;
  if (view==="login") return <Login notice={notice} onSuccess={()=>{setNotice("");setError("");setView("opening");setRefresh(value=>value+1);}}/>;
  const maxPage=Math.max(1,Math.ceil((list?.matched ?? 0)/enquiryPageSize));
  const matching=list?.matched ?? 0;

  return <div className="admin-wrap admin-content">
    <div className="admin-heading">
      <div><p className="admin-kicker">Private workspace</p><h1>Project enquiries</h1></div>
      <div className="admin-actions">
        <button className="admin-action" type="button" disabled={busy} onClick={download}><Download size={17} aria-hidden="true"/> Export CSV</button>
        <button className="admin-action" type="button" disabled={busy} onClick={signOut}><LogOut size={17} aria-hidden="true"/> Sign out</button>
      </div>
    </div>
    {notice && <p className="admin-notice" role="status">{notice}</p>}
    {error && <p className="admin-error" role="alert">{error}</p>}
    <dl className="admin-counts">
      {(["total",...enquiryStatuses] as const).map(key=><div key={key}>
        <dt>{key==="total" ? "Total enquiries" : statusLabels[key]}</dt><dd>{list?.counts[key] ?? "—"}</dd>
      </div>)}
    </dl>
    <div className="admin-workbench">
      <section className="admin-panel admin-list" aria-labelledby="admin-list-heading">
        <h2 id="admin-list-heading">Inbox</h2>
        <form className="admin-filter" onSubmit={filter}>
          <div><label htmlFor="admin-search">Search enquiries</label><input name="q" id="admin-search" type="search" maxLength={100} placeholder="Name, email or project"/></div>
          <div><label htmlFor="admin-filter">Filter by status</label><select name="status" id="admin-filter"><option value="">All statuses</option>{enquiryStatuses.map(status=><option key={status} value={status}>{titles[status]}</option>)}</select></div>
          <button className="admin-action" type="submit"><Search size={16} aria-hidden="true"/> Search</button>
        </form>
        <p className="admin-muted" aria-live="polite">{matching} matching {matching===1 ? "enquiry" : "enquiries"}</p>
        {list?.items.length ? <ul className="admin-results">{list.items.map(item=>
          <li key={item.id}><button type="button" aria-pressed={item.id===selected} disabled={busy}
            onClick={()=>{if(item.id!==selected){setDetail(undefined);setDetailLoading(true);setSelected(item.id);setError("");}}}>
            <span><strong>{item.client_name}</strong><span>{item.project_type} · {formatDate(item.submitted_at)}</span></span>
            <span className={"admin-status status-"+item.status}>{titles[item.status]}</span>
          </button></li>)}</ul> : <p className="admin-empty">No enquiries match the current filters.</p>}
        {maxPage>1 && <div className="admin-pagination" aria-label="Enquiry pages">
          <button className="admin-action" type="button" disabled={filters.page<=1} onClick={()=>setFilters(old=>({...old,page:old.page-1}))}>Previous</button>
          <span>Page {filters.page} of {maxPage}</span>
          <button className="admin-action" type="button" disabled={filters.page>=maxPage} onClick={()=>setFilters(old=>({...old,page:old.page+1}))}>Next</button>
        </div>}
      </section>
      <section className="admin-panel admin-detail" aria-labelledby="admin-detail-heading">
        <h2 id="admin-detail-heading" tabIndex={-1} ref={detailHeading}>{detail?.client_name ?? "Enquiry details"}</h2>
        {detailLoading && <p role="status">Loading enquiry…</p>}
        {!detail && !detailLoading && <p className="admin-muted">Select an enquiry to see the project details and reply options.</p>}
        {detail && <>
          <dl className="admin-facts">
            <div><dt>Email</dt><dd>{detail.email}</dd></div><div><dt>Phone</dt><dd>{detail.phone}</dd></div>
            <div><dt>Company</dt><dd>{detail.company ?? "—"}</dd></div><div><dt>Project type</dt><dd>{detail.project_type}</dd></div>
            <div><dt>Budget</dt><dd>{detail.budget ?? "—"}</dd></div><div><dt>Submitted</dt><dd>{formatDate(detail.submitted_at)}</dd></div>
            <div><dt>Consent</dt><dd>{detail.consent ? "Given" : "—"}</dd></div><div><dt>Reference</dt><dd>{detail.id}</dd></div>
          </dl>
          <h3>Project details</h3><p className="admin-project-description">{detail.project_description}</p>
          <div className="admin-actions admin-replies">
            <a className="admin-action" href={`mailto:${encodeURIComponent(detail.email).replace("%40","@")}?subject=${encodeURIComponent("Re: Your website project enquiry")}`}><Mail size={16} aria-hidden="true"/> Reply by email</a>
            <a className="admin-action" href={`https://wa.me/${detail.phone.slice(1)}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true"/> Reply on WhatsApp</a>
          </div>
          <form className="admin-notes" key={detail.id} method="post" onSubmit={save}>
            <label htmlFor="enquiry-status">Enquiry status</label>
            <select id="enquiry-status" name="status" defaultValue={detail.status}>{enquiryStatuses.map(status=><option key={status} value={status}>{titles[status]}</option>)}</select>
            <label htmlFor="enquiry-notes">Private notes</label>
            <textarea id="enquiry-notes" name="notes" defaultValue={detail.internal_notes} rows={4} maxLength={5000}/>
            <div className="admin-actions">
              <button className="admin-action primary" type="submit" disabled={busy}>Save changes</button>
              <button className="admin-action admin-danger" type="button" onClick={remove} disabled={busy}><Trash2 size={16} aria-hidden="true"/> Delete enquiry</button>
            </div>
          </form>
        </>}
      </section>
    </div>
  </div>;
}

