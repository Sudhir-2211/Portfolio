import {Mail,MessageCircle,ArrowUpRight} from "lucide-react";
import {projectWhatsAppUrl,site} from "@/config/site";

export function ContactLinks({compact=false}: {compact?:boolean}) {
  return <div className={compact ? "direct-contact compact" : "direct-contact"} aria-label="Direct contact">
    <a href={site.emailUrl}><Mail size={17} aria-hidden="true"/><span>{compact ? "Email me" : site.email}</span></a>
    <a href={projectWhatsAppUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true"/><span>{compact ? "WhatsApp" : site.whatsappNumber}</span><ArrowUpRight size={14} aria-hidden="true"/></a>
  </div>;
}

export function FloatingWhatsApp() {
  return <a href={projectWhatsAppUrl} className="floating-whatsapp" target="_blank" rel="noopener noreferrer" aria-label="Chat with Sudhir on WhatsApp">
    <MessageCircle size={23} aria-hidden="true"/><span>WhatsApp</span>
  </a>;
}

