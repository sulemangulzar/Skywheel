import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { business, serviceGroups } from "@/lib/business";

export const metadata: Metadata = {
  title: "About",
  description: `Meet ${business.name} in ${business.address}. Oil, lube and filter service, car care, batteries and backup power solutions.`,
};

const values = [
  { number: "01", title: "Start with your car.", text: "For an oil change, tyre question or mechanical concern, bring your vehicle’s make, model and the details of what needs attention. The right conversation starts with the right information." },
  { number: "02", title: "Think beyond the drive.", text: "Looking at a battery, UPS or an inverter? Discuss your equipment and power needs with the team before choosing a setup." },
  { number: "03", title: "Talk before you decide.", text: "Ask directly about availability, suitability, pricing and service arrangements. Catalog data is illustrative, not a confirmed stock list. WhatsApp order requests require manual business confirmation and do not book a service." },
];

export default function AboutPage() {
  return (
    <main className="bg-background text-ink">
      <section className="container-shell pb-12 pt-14 sm:pb-16 sm:pt-20">
        <p className="eyebrow text-muted">{business.name} / {business.address}</p>
        <div className="mt-7 grid items-end gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <h1 className="text-[clamp(3.5rem,8vw,7.5rem)] font-semibold leading-[0.94] tracking-[-0.065em]">Built around<br />the drive<span className="text-accent">.</span></h1>
          <div className="max-w-md pb-1">
            <p className="text-lg leading-relaxed text-muted">Car care for the everyday drive. Power solutions beyond it. Find us in {business.address} for oil, lube and filter service, workshop needs and more.</p>
            <a href="#our-story" className="mt-6 inline-flex items-center gap-3 text-sm font-semibold hover:text-accent">Get to know us <ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
        </div>
      </section>

      <figure className="container-shell">
        <div className="relative overflow-hidden rounded-sm bg-ink">
          <img src="/hero-porsche.jpg" alt="A black performance car on the open road" width={2200} height={1250} fetchPriority="high" className="h-[300px] w-full object-cover object-center sm:h-[460px] lg:h-[560px]" />
          <div className="absolute bottom-5 left-5 bg-paper px-4 py-3 sm:bottom-8 sm:left-8">
            <p className="eyebrow text-ink">For the road ahead.</p>
          </div>
        </div>
        <figcaption className="mt-3 flex flex-wrap justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          <span>A shared appreciation for the drive</span><span>Editorial imagery / Unsplash</span>
        </figcaption>
      </figure>

      <section id="our-story" className="container-shell grid scroll-mt-28 gap-8 py-20 sm:py-28 lg:grid-cols-[1fr_2fr] lg:gap-20">
        <p className="eyebrow pt-2 text-muted">01 / Here in Gujrat</p>
        <div className="max-w-3xl">
          <h2 className="text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl">Care for your car.<br />Power for your everyday.</h2>
          <div className="mt-8 grid gap-5 text-base leading-8 text-muted sm:grid-cols-2 sm:gap-8">
            {serviceGroups.map((group) => <p key={group.id}>{group.description} Our services include {group.services.join(", ")}.</p>)}
          </div>
          <p className="mt-6 border-l-2 border-line pl-5 text-sm leading-6 text-muted">{business.name} is a real business at {business.address}. Catalog listings remain illustrative. Cart and single-product checkout prepare WhatsApp order requests, not automatically accepted orders. WhatsApp checkout is not live until a verified number is configured; local request previews and calling remain available. No payment is collected or appointment booked, and the business must confirm pricing, stock and delivery.</p>
        </div>
      </section>

      <section className="border-y border-line">
        <div className="container-shell grid gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_2fr] lg:gap-20">
          <div><p className="eyebrow text-muted">02 / A useful starting point</p><h2 className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">A little detail.<br />A better conversation.</h2></div>
          <div>
            {values.map((value) => (
              <div key={value.number} className="grid grid-cols-[32px_1fr] gap-4 border-b border-line py-7 first:pt-0 last:border-0 last:pb-0 sm:grid-cols-[48px_1fr]">
                <span className="pt-1 font-mono text-xs text-accent">{value.number}</span>
                <div><h3 className="text-2xl font-semibold tracking-[-0.03em]">{value.title}</h3><p className="mt-3 max-w-xl text-base leading-7 text-muted">{value.text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-shell flex flex-col items-start justify-between gap-8 py-16 sm:py-20 md:flex-row md:items-center">
        <div><p className="eyebrow text-muted">Your next move</p><h2 className="mt-4 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">Find your road.</h2></div>
        <div className="flex flex-wrap gap-3"><Link href="/services" className="btn btn-dark">Explore our services <ArrowUpRight size={17} aria-hidden="true" /></Link><a href={business.phoneHref} className="btn btn-outline">Call {business.phone}</a></div>
      </section>
    </main>
  );
}
