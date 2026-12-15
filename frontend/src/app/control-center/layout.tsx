import Link from "next/link";
import type { ReactNode } from "react";

const links = [
  ["Overview", "/control-center"],
  ["Products", "/control-center/products"],
  ["Orders", "/control-center/orders"],
  ["Inventory", "/control-center/inventory"],
  ["Catalogue", "/control-center/catalogue"],
  ["Brands", "/control-center/brands"],
  ["Categories", "/control-center/categories"],
  ["Suppliers", "/control-center/suppliers"],
] as const;

export default function ControlCenterLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-paper"><aside className="border-b border-line bg-ink text-white"><div className="container-shell flex flex-wrap items-center justify-between gap-4 py-4"><Link href="/control-center" className="font-bold tracking-tight">SkyWheel <span className="font-normal text-on-dark">/ Control center</span></Link><nav aria-label="Admin navigation" className="flex flex-wrap gap-1">{links.map(([label, href]) => <Link key={href} href={href} className="rounded px-3 py-2 text-xs font-semibold text-on-dark transition hover:bg-white/10 hover:text-white">{label}</Link>)}</nav><Link href="/control-center" className="text-xs text-on-dark hover:text-white">Dashboard</Link></div></aside>{children}</div>;
}
