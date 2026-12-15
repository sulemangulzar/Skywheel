import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Check } from 'lucide-react';
import { guides } from '@/lib/guides';

export const metadata: Metadata = {
  title: 'Guides — A little knowledge. A better drive.',
  description: 'Understand tyre sizes, choose alloy wheels with confidence and build a better tyre-care routine. Practical guides from SkyWheel.',
};

export default function GuidesPage() {
  const [featured, ...remaining] = guides;

  return (
    <main>
      <header className="container-shell pt-8 pb-12 md:pt-12 md:pb-16">
        <nav aria-label="Breadcrumb" className="mb-14 text-xs text-muted">
          <ol className="flex items-center gap-3">
            <li><Link href="/" className="hover:text-accent">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">Guides</li>
          </ol>
        </nav>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-5 flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-accent" />The SkyWheel field notes</p>
            <h1 className="max-w-3xl text-[clamp(2.8rem,6.4vw,5.5rem)] leading-[1.03] font-bold tracking-[-0.065em]">A little knowledge.<br /><span className="text-muted">A better drive.</span></h1>
          </div>
          <div className="max-w-sm md:pb-2">
            <p className="text-sm leading-7 text-muted">Good choices start with understanding. Practical notes on what fits, what matters and how to look after your connection to the road.</p>
            <a href="#field-notes" className="mt-6 inline-flex items-center gap-3 text-xs font-bold hover:text-accent">Explore the guides <ArrowDown size={15} aria-hidden="true" /></a>
          </div>
        </div>
      </header>

      <section id="field-notes" aria-labelledby="guides-heading" className="container-shell pb-16 md:pb-24">
        <div className="mb-5 flex items-center justify-between border-t border-line pt-5">
          <h2 id="guides-heading" className="eyebrow">The reading list</h2>
          <span className="eyebrow text-muted">03 guides / Made for the road</span>
        </div>
        <Link href={`/guides/${featured.slug}`} className="group grid overflow-hidden rounded-sm border border-line lg:grid-cols-[1.15fr_1fr]">
          <div className="relative flex min-h-72 flex-col justify-between overflow-hidden bg-tint p-7 sm:min-h-96 sm:p-10">
            <div className="flex justify-between text-ink"><span className="eyebrow">01 / Decoding the sidewall</span><ArrowUpRight size={22} aria-hidden="true" className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></div>
            <div aria-hidden="true" className="pointer-events-none absolute -right-24 -bottom-52 size-[450px] rounded-full border-[52px] border-line opacity-60" />
            <div className="relative my-9">
              <p className="font-mono text-[clamp(2.5rem,6vw,5.3rem)] leading-none font-bold tracking-[-0.08em]">205<span className="text-muted">/</span>55 <span className="text-accent">R16</span></p>
              <div className="mt-5 grid max-w-md grid-cols-3 border-t border-line pt-4 font-mono text-[10px] tracking-wider uppercase"><span>Width<br /><span className="text-muted">Millimetres</span></span><span>Profile<br /><span className="text-muted">Percentage</span></span><span>Rim diameter<br /><span className="text-muted">Inches</span></span></div>
            </div>
            <p className="eyebrow relative text-ink">A small code. A lot of information.</p>
          </div>
          <div className="flex flex-col justify-center bg-surface p-7 sm:p-10 lg:p-14">
            <p className="eyebrow mb-6 text-muted">{featured.category} <span className="mx-2">/</span> {featured.readTime}</p>
            <h3 className="section-title max-w-lg transition-colors group-hover:text-accent">{featured.title}</h3>
            <p className="mt-5 max-w-md text-sm leading-7 text-muted">{featured.excerpt}</p>
            <span className="mt-8 inline-flex items-center gap-3 text-xs font-bold">Read the guide <ArrowUpRight size={16} aria-hidden="true" /></span>
          </div>
        </Link>

        <div className="mt-7 grid gap-7 md:grid-cols-2">
          {remaining.map((guide, index) => (
            <Link key={guide.slug} href={`/guides/${guide.slug}`} className="group overflow-hidden rounded-sm border border-line">
              <div className="relative aspect-[16/9] overflow-hidden bg-night">
                <Image src={guide.visual === 'wheel' ? '/hero-porsche.jpg' : '/driving.jpg'} alt={guide.visual === 'wheel' ? 'Porsche with alloy wheels, an illustration of considered wheel styling' : 'A road journey, the everyday reason to keep tyres in good condition'} fill sizes="(max-width: 767px) 100vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                <span className="eyebrow absolute bottom-6 left-7 text-white">0{index + 2} / {guide.topic}</span>
                <span className="absolute right-6 bottom-5 flex size-10 items-center justify-center rounded-full border border-white/50 text-white"><ArrowUpRight size={18} aria-hidden="true" /></span>
              </div>
              <div className="p-7 sm:p-9">
                <p className="eyebrow mb-4 text-muted">{guide.category} <span className="mx-2">/</span> {guide.readTime}</p>
                <h3 className="max-w-md text-3xl leading-tight font-bold tracking-[-0.045em] transition-colors group-hover:text-accent">{guide.title}</h3>
                <p className="mt-4 max-w-lg text-sm leading-7 text-muted">{guide.excerpt}</p>
                <span className="mt-6 inline-flex items-center gap-3 text-xs font-bold">Read the guide <ArrowUpRight size={16} aria-hidden="true" /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="fit-heading" className="bg-tint py-12 md:py-16">
        <div className="container-shell grid items-center gap-10 lg:grid-cols-[1fr_1fr_auto]">
          <div><p className="eyebrow mb-4 text-ink">One principle, every setup</p><h2 id="fit-heading" className="section-title">Fit first.<br />Everything else follows.</h2></div>
          <div>
            <p className="text-sm leading-7 text-ink">These guides explain the essentials, not a fitment approval. Before ordering, check the details that belong to your vehicle.</p>
            <ul className="mt-5 space-y-3 text-xs font-semibold">{['Manufacturer-approved specification', 'Correct load and speed ratings', 'Professional fitment verification'].map((item) => <li key={item} className="flex items-center gap-3"><Check size={15} aria-hidden="true" />{item}</li>)}</ul>
          </div>
          <Link href="/shop" className="btn btn-dark justify-self-start">Explore the collection <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>
    </main>
  );
}
