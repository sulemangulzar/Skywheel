import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Phone } from "lucide-react";
import { business, serviceGroups } from "@/lib/business";

export const metadata: Metadata = {
  title: "Services",
  description: `${business.name}: car wash, oil change and filters, tyres, mechanic services, car batteries, UPS, lithium batteries and inverters in ${business.address}.`,
};

type Service = (typeof serviceGroups)[number]["services"][number];
const descriptions: Record<Service, string> = {
  "Car wash": "A fresh start for your everyday drive. Speak to the team about washing your car and what your visit involves.",
  "Oil change & filters": "Oil, lube and filter service. Share your vehicle model and service needs to discuss the appropriate oil and filters.",
  Tyres: "Start with the size on your sidewall and your vehicle’s specifications. Ask about tyre options and confirm suitability before choosing.",
  "Mechanic services": "Something not feeling right? Describe the symptoms, your vehicle and any recent work so you can discuss the next step.",
  "Car batteries": "Discuss your vehicle’s battery requirements and starting concerns. Confirm compatibility and availability with the team.",
  UPS: "Explore backup power for your needs. Bring a list of the equipment you want to run and discuss capacity and compatibility.",

  "Lithium batteries": "Discuss energy storage, capacity and compatibility with your equipment before selecting a lithium battery.",
  Inverters: "The right inverter depends on the rest of your setup. Share your load requirements and existing equipment to start the conversation.",
};

export default function ServicesPage() {
  return (
    <main className="bg-background text-ink">
      <header className="container-shell pb-12 pt-14 sm:pb-16 sm:pt-20">
        <p className="eyebrow text-muted">{business.name} / Oil Lube & Filter Service</p>
        <div className="mt-7 grid items-end gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <h1 className="text-[clamp(3.5rem,8vw,7.5rem)] font-semibold leading-[0.94] tracking-[-0.065em]">For the drive.<br />And beyond<span className="text-accent">.</span></h1>
          <div className="max-w-md pb-1">
            <p className="text-lg leading-relaxed text-muted">Car care, batteries and power solutions in {business.address}. Start with what you need. Talk through the details with our team.</p>
            <a href={business.phoneHref} className="mt-6 inline-flex items-center gap-3 text-sm font-semibold hover:text-accent"><Phone size={17} aria-hidden="true" />{business.phone}</a>
          </div>
        </div>
        <nav aria-label="Service groups" className="mt-10 flex flex-wrap gap-x-8 gap-y-4 border-t border-line pt-6">
          {serviceGroups.map((group) => <a key={group.id} href={`#${group.id}`} className="inline-flex items-center gap-3 text-sm font-semibold hover:text-accent">{group.title}<ArrowDown size={15} aria-hidden="true" /></a>)}
        </nav>
      </header>
      {serviceGroups.map((group, index) => (
        <section id={group.id} key={group.id} aria-labelledby={`${group.id}-title`} className={`scroll-mt-28 border-t border-line ${index === 1 ? "bg-surface" : ""}`}>
          <div className="container-shell grid gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_1.5fr] lg:gap-24">
            <div>
              <p className="eyebrow text-muted">{group.label}</p>
              <h2 id={`${group.id}-title`} className="mt-5 max-w-md text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl">{group.title}</h2>
              <p className="mt-6 max-w-sm text-base leading-7 text-muted">{group.description}</p>
              <a href={business.phoneHref} className="mt-7 inline-flex items-center gap-2 text-sm font-semibold hover:text-accent">Call to discuss <ArrowUpRight size={17} aria-hidden="true" /></a>
            </div>
            <ul>
              {group.services.map((service, serviceIndex) => (
                <li key={service} className="grid grid-cols-[32px_1fr] gap-4 border-b border-line py-7 first:pt-0 last:border-0 last:pb-0 sm:grid-cols-[48px_1fr]">
                  <span className="pt-1 font-mono text-xs text-accent">{String(serviceIndex + 1).padStart(2, "0")}</span>
                  <div><h3 className="text-2xl font-semibold tracking-[-0.03em]">{service}</h3><p className="mt-3 max-w-xl text-base leading-7 text-muted">{descriptions[service]}</p></div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
      <section className="bg-ink text-paper">
        <div className="container-shell grid gap-8 py-16 sm:py-20 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div><p className="eyebrow text-on-dark">Your next step / {business.address}</p><h2 className="mt-5 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">Let’s talk details.</h2><p className="mt-5 max-w-xl text-base leading-7 text-on-dark">Call to confirm availability, pricing and arrangements. This page does not make a booking. Cart and single-product checkout prepare manually confirmed WhatsApp order requests using illustrative catalog data; no order is created automatically or payment collected. Until a verified WhatsApp number is configured, use the local request preview or call. The team must confirm pricing, stock and delivery.</p></div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <a href={business.phoneHref} className="btn border border-paper bg-paper text-ink hover:bg-tint"><Phone size={17} aria-hidden="true" />Call {business.phone}</a>
            <Link href="/contact" className="btn border border-on-dark/40 text-paper hover:bg-paper/10">Find us <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
