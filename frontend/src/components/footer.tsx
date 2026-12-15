import Link from "next/link";
import { ArrowUpRight, Facebook, Instagram, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/logo";
import { business } from "@/lib/business";

const columns = [
  { title: "Shop & services", links: [["Oils", "/shop/oils"], ["Tyres", "/shop/tyres"], ["Accessories", "/shop/accessories"], ["Car care & power", "/services"]] },
  { title: "Here to help", links: [["Contact & location", "/contact"], ["FAQs", "/faq"], ["Shipping & delivery", "/shipping"], ["Returns & exchanges", "/returns"]] },
  { title: "SkyWheel Gujrat", links: [["About us", "/about"], ["Guides", "/guides"], ["Your cart", "/cart"], ["Find your tyre size", "/guides/understanding-tyre-sizes"]] },
];
export function Footer() {
  return <footer className="border-t-[3px] border-accent bg-ink text-white">
    <div className="container-shell">

      <div className="grid grid-cols-2 gap-x-7 gap-y-7 py-8 sm:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-10 lg:py-10">
        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <Logo light />
          <a href={business.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-xs text-on-dark hover:text-white"><MapPin size={14} className="shrink-0" aria-hidden="true" />{business.address} <ArrowUpRight size={12} className="shrink-0" aria-hidden="true" /></a>
                    <a href={business.phoneHref} className="mt-3 flex items-center gap-2 text-sm text-on-dark hover:text-white"><Phone size={14} aria-hidden="true" />{business.phone}</a>
          <div className="mt-5 flex gap-2">
            <a href={business.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="SkyWheel Gujrat on Instagram" className="flex size-9 items-center justify-center rounded-sm border border-white/20 transition-colors hover:bg-white/10"><Instagram size={16} /></a>
            <a href={business.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="SkyWheel on Facebook" className="flex size-9 items-center justify-center rounded-sm border border-white/20 transition-colors hover:bg-white/10"><Facebook size={16} /></a>
            <a href={business.tiktokUrl} target="_blank" rel="noopener noreferrer" aria-label="SkyWheel Gujrat on TikTok" className="flex size-9 items-center justify-center rounded-sm border border-white/20 transition-colors hover:bg-white/10"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3v12.5a4.5 4.5 0 1 1-4-4.47M14 3c0 4 2.5 6 6 6V6c-2-.3-3-1.3-3-3Z" /></svg></a>
          </div>
        </div>
        {columns.map((column) => <div key={column.title}><h2 className="mb-4 text-sm font-semibold text-white">{column.title}</h2><ul className="space-y-2.5">{column.links.map(([label, href]) => <li key={href}><Link href={href} className="text-xs text-on-dark transition-colors hover:text-white hover:underline hover:underline-offset-4">{label}</Link></li>)}</ul></div>)}
      </div>
      <div className="flex flex-col justify-between gap-4 border-t border-white/15 py-4 text-xs text-on-dark/75 sm:flex-row"><p>© {new Date().getFullYear()} {business.name}.</p><div className="flex flex-wrap gap-5"><span>Online shop preview</span><Link href="/privacy" className="hover:text-white">Privacy policy</Link><Link href="/terms" className="hover:text-white">Terms of service</Link></div></div>
    </div>
  </footer>;
}
