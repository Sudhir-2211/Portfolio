import type {Metadata} from "next";
import Link from "next/link";
import {AdminBlog} from "@/components/admin-blog";
import "../admin.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {title: "Private blog management", robots: {index: false, follow: false, nocache: true}};

export default function AdminBlogPage() {
  return <main className="admin-page">
    <header className="admin-header"><div className="admin-wrap">
      <Link href="/" className="admin-brand">SK<span>.</span>dev</Link>
      <div className="admin-actions"><Link href="/admin" className="admin-back">Enquiries</Link><Link href="/blog" className="admin-back">Public blog</Link></div>
    </div></header>
    <AdminBlog/>
  </main>;
}
