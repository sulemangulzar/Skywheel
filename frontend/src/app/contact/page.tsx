import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { business } from "@/lib/business";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: `Call ${business.name} on ${business.phone} or find directions to ${business.address}. Ask about car care, batteries and power solutions.`,
};

export default function ContactPage() {
  return (
    <main className="bg-background text-ink">
      <header className="container-shell border-b border-line pb-12 pt-14 sm:pb-16 sm:pt-20">
        <p className="eyebrow text-muted">{business.name} / Let’s talk</p>
        <h1 className="mt-6 text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-8xl">Your car. Your power.<br />A conversation away<span className="text-accent">.</span></h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted">From an oil change to a backup-power question. Call the team or find us in {business.address}.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={business.phoneHref} className="btn btn-dark"><Phone size={17} aria-hidden="true" />Call {business.phone}</a>
          <a href={business.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">Get directions <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
      </header>
      <div className="container-shell grid gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_1.35fr] lg:gap-24">
        <aside>
          <p className="eyebrow text-muted">01 / Find us in Gujrat</p>
          <section aria-labelledby="location-title" className="mt-5 rounded-sm border border-line bg-tint p-6 sm:p-8">
            <MapPin size={25} className="text-accent" aria-hidden="true" />
            <h2 id="location-title" className="mt-5 text-3xl font-semibold tracking-[-0.04em]">{business.name}</h2>
            <address className="mt-3 text-base not-italic leading-7 text-muted">{business.address}</address>
            <a href={business.phoneHref} className="mt-5 inline-flex items-center gap-3 text-xl font-medium hover:text-accent"><Phone size={19} aria-hidden="true" />{business.phone}</a>
            <p className="mt-4 text-sm leading-6 text-muted">Call to check availability and discuss your visit. Open the supplied map link for directions.</p>
            <a href={business.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold hover:text-accent">Open in Maps <ArrowUpRight size={16} aria-hidden="true" /></a>
          </section>
          <div className="my-8 border-b border-line pb-8">
            <p className="eyebrow text-muted">Find us on social</p>
            <div className="mt-5 flex flex-col items-start gap-4">
              {[{ label: `Instagram / @${business.instagramHandle}`, href: business.instagramUrl }, { label: "Facebook", href: business.facebookUrl }, { label: "TikTok", href: business.tiktokUrl }].map((social) => (
                <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold hover:text-accent">{social.label}<ArrowUpRight size={15} aria-hidden="true" /></a>
              ))}
            </div>
          </div>
          <p className="text-sm leading-6 text-muted">The business and contact details are real. The catalog is illustrative; WhatsApp requests need the team’s confirmation. This inquiry form does not send a message or book a service.</p>
          <div className="mt-5 flex flex-col items-start gap-4">
            {[{ href: "/services", label: "Explore our services" }, { href: "/faq", label: "Frequently asked questions" }].map((link) => <Link key={link.href} href={link.href} className="inline-flex items-center gap-2 text-sm font-semibold hover:text-accent">{link.label}<ArrowUpRight size={15} aria-hidden="true" /></Link>)}
          </div>
        </aside>
        <section aria-labelledby="inquiry-title">
          <p className="eyebrow text-muted">02 / Your inquiry</p>
          <h2 id="inquiry-title" className="mt-5 text-3xl font-semibold tracking-[-0.04em]">Put it in writing.</h2>
          <p className="mb-8 mt-3 text-sm leading-6 text-muted">Prepare a brief to refer to on a call or copy and send yourself through a supplied social channel. This form works locally in your browser; it does not send a message or create a booking.</p>
          <ContactForm />
        </section>
      </div>
    </main>
  );
}
