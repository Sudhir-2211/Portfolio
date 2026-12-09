import type {Metadata} from "next";
import Link from "next/link";
import {ArrowLeft} from "lucide-react";
import {AdminDashboard} from "@/components/admin-dashboard";
import "./admin.css";

export const dynamic="force-dynamic";
export const metadata: Metadata = {
  title:"Private admin",
  robots:{index:false,follow:false,nocache:true},
};

export default function AdminPage() {
  return <main className="admin-page">
    <header className="admin-header"><div className="admin-wrap">
      <Link href="/" className="admin-brand">SK<span>.</span>dev</Link>
      <div className="admin-actions"><Link href="/admin/blog" className="admin-back">Blog management</Link>
        <Link href="/" className="admin-back"><ArrowLeft size={17} aria-hidden="true"/> Portfolio</Link></div>
    </div></header>
    <AdminDashboard/>
  </main>;
}

