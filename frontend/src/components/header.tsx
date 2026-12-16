"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef } from "react";
import { ArrowRight, MapPin, Menu, Phone, Search, ShoppingBag, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { useCart } from "@/components/cart-provider";
import { business } from "@/lib/business";

const links = [{ label: "Oils", href: "/shop/oils" }, { label: "Tyres", href: "/shop/tyres" }, { label: "Accessories", href: "/shop/accessories" }, { label: "Our services", href: "/services" }, { label: "About us", href: "/about" }];
export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { count, setIsOpen } = useCart();
  const menu = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLDialogElement>(null);
  function closeMenu() {
    const dialog = menu.current;
    if (!dialog || !dialog.open) return;
    dialog.setAttribute("data-closing", "true");
    window.setTimeout(() => {
      dialog.removeAttribute("data-closing");
      dialog.close();
    }, 180);
  }
  return <>
    <div className="bg-ink text-white">
      <div className="container-shell flex h-9 items-center justify-between gap-3 text-[10px] sm:text-xs">
        <a href={business.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-1.5 truncate text-on-dark hover:text-white"><MapPin size={11} className="shrink-0" aria-hidden="true" /><span className="truncate">{business.address}</span></a>
        <span className="hidden text-xs text-on-dark md:block">Car care, tyres, batteries</span>
        <a href={business.phoneHref} className="flex shrink-0 items-center gap-1.5 font-semibold"><Phone size={11} aria-hidden="true" />{business.phone}</a>
      </div>
    </div>
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="container-shell flex h-18 items-center justify-between gap-2 sm:gap-6">
        <Logo />
        <nav aria-label="Main navigation" className="hidden h-full items-center gap-7 lg:flex">
          {links.map((link) => <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} className={`relative flex h-full items-center text-[12px] font-semibold transition-colors hover:text-accent ${pathname === link.href ? "text-accent after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-accent" : "text-ink/80"}`}>{link.label}</Link>)}
        </nav>
        <div className="flex shrink-0 items-center gap-0 sm:gap-4">
          <button onClick={() => search.current?.showModal()} aria-label="Open product search" className="p-2 text-ink hover:text-accent"><Search size={19} strokeWidth={1.6} /></button>
          <span className="hidden h-5 w-px bg-line sm:block" />
          <button onClick={() => setIsOpen(true)} className="flex items-center gap-2 p-2 text-xs font-semibold" aria-label={`Open cart, ${count} items`}><ShoppingBag size={19} strokeWidth={1.6} /><span className="hidden lg:inline">Cart</span><span className="flex size-5 items-center justify-center rounded-full bg-tint text-[10px]">{count}</span></button>
          <button onClick={() => menu.current?.showModal()} aria-label="Open navigation menu" className="p-2 lg:hidden"><Menu size={22} /></button>
        </div>
      </div>
    </header>
    <dialog ref={menu} onCancel={(event) => { event.preventDefault(); closeMenu(); }} className="mobile-drawer fixed inset-0 m-0 h-dvh max-h-dvh w-full max-w-none overflow-y-auto bg-paper p-6 text-ink" aria-label="Navigation">
      <div className="flex items-center justify-between"><Logo onNavigate={closeMenu} /><button onClick={closeMenu} aria-label="Close menu" className="p-2"><X size={22} /></button></div>
      <nav className="mt-8" aria-label="Mobile navigation">{[...links, { label: "Contact & location", href: "/contact" }].map((link) => <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} onClick={closeMenu} className="flex items-center justify-between border-b border-line py-4 text-lg font-semibold"><span>{link.label}</span><ArrowRight size={18} /></Link>)}</nav>
      <a href={business.phoneHref} className="btn btn-dark mt-8 w-full"><Phone size={15} />Call {business.phone}</a>
      <p className="mt-6 text-sm text-muted">{business.address}</p>
    </dialog>
    <dialog ref={search} className="fixed inset-x-0 top-28 mx-auto w-[calc(100%_-_32px)] max-w-2xl rounded-md bg-paper p-6 text-ink sm:p-8" aria-labelledby="search-title">
      <div className="mb-6 flex items-center justify-between"><h2 id="search-title" className="text-2xl font-semibold">Search products</h2><button onClick={() => search.current?.close()} aria-label="Close search" className="p-2"><X size={19} /></button></div>
      <form onSubmit={(event) => { event.preventDefault(); const query = String(new FormData(event.currentTarget).get("q") ?? "").trim(); search.current?.close(); router.push(`/shop${query ? `?q=${encodeURIComponent(query)}` : ""}`); }} className="flex gap-2">
        <label className="sr-only" htmlFor="header-search">Product name, brand or size</label><input autoFocus id="header-search" name="q" type="search" placeholder="Try Michelin, 185/65 R15, or wheels" className="field search-input min-w-0 flex-1" /><button className="btn btn-dark px-4" aria-label="Search products"><ArrowRight size={20} /></button>
      </form>
      <p className="mt-6 text-sm text-muted">Shop by category</p><div className="mt-3 flex flex-wrap gap-3">{links.slice(0, 3).map((link) => <Link key={link.href} href={link.href} onClick={() => search.current?.close()} className="rounded-sm border border-line px-3 py-2 text-xs hover:bg-tint">{link.label} ↗</Link>)}</div>
    </dialog>
  </>;
}
