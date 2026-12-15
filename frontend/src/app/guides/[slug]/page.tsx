import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUp, ArrowUpRight, Check, Info } from 'lucide-react';
import { guides, type Guide } from '@/lib/guides';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) notFound();

  return {
    title: guide.title,
    description: guide.excerpt,
    openGraph: { title: guide.title, description: guide.excerpt, type: 'article' },
  };
}

function TyreDiagram() {
  return (
    <div className="grid items-center gap-8 bg-tint p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
      <svg viewBox="0 0 400 320" role="img" aria-labelledby="tyre-diagram-title tyre-diagram-desc" className="mx-auto w-full max-w-sm">
        <title id="tyre-diagram-title">Tyre and wheel: two different diameters</title>
        <desc id="tyre-diagram-desc">A front view of a tyre surrounding a wheel. The marked rim diameter spans the wheel’s bead seats, not the outside of the tyre. Schematic, not to scale.</desc>
        <circle className="fill-ink" cx="180" cy="160" r="137" />
        <circle className="stroke-muted" cx="180" cy="160" r="123" fill="none" strokeWidth="2" strokeDasharray="3 8" />
        <circle className="fill-line stroke-paper" cx="180" cy="160" r="93" strokeWidth="3" />
        <circle className="fill-tint stroke-subtle" cx="180" cy="160" r="75" strokeWidth="2" />
        {[0, 72, 144, 216, 288].map((angle) => <path className="fill-subtle" key={angle} d="M170 145 L164 90 L196 90 L190 145 Z" transform={`rotate(${angle} 180 160)`} />)}
        <circle className="fill-line stroke-muted" cx="180" cy="160" r="25" strokeWidth="2" />
        <path className="stroke-accent" d="M87 160 H273 M87 150 V170 M273 150 V170" strokeWidth="3" />
        <path className="stroke-accent" d="M273 160 H351 V116" fill="none" strokeWidth="2" />
        <text className="fill-accent" x="350" y="97" textAnchor="end" fontSize="13" fontFamily="monospace">RIM Ø</text>
        <text className="fill-on-dark" x="180" y="54" textAnchor="middle" fontSize="12" fontFamily="monospace" letterSpacing="3">205 / 55 R16</text>
      </svg>
      <div>
        <p className="eyebrow mb-5 text-ink">Anatomy of a size / Example only</p>
        <p className="font-mono text-[clamp(1.9rem,4.7vw,4.3rem)] leading-tight font-bold tracking-[-0.07em]">205/55 <span className="text-accent">R16</span> <span className="text-muted">91V</span></p>
        <dl className="mt-7 grid grid-cols-2 gap-x-5 gap-y-5 border-t border-line pt-6 sm:grid-cols-3">
          {[
            ['205', 'Nominal width, mm'],
            ['55', 'Sidewall / width, %'],
            ['R', 'Radial construction'],
            ['16', 'Rim diameter, inches'],
            ['91', 'Load index'],
            ['V', 'Speed rating'],
          ].map(([code, meaning]) => <div key={code}><dt className="font-mono text-lg font-bold">{code}</dt><dd className="mt-1 text-xs leading-5 text-ink">{meaning}</dd></div>)}
        </dl>
      </div>
    </div>
  );
}

function WheelDiagram() {
  return (
    <div className="grid items-center gap-8 bg-night p-6 text-on-dark sm:p-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
      <svg viewBox="0 0 440 330" role="img" aria-labelledby="wheel-diagram-title wheel-diagram-desc" className="mx-auto w-full max-w-md">
        <title id="wheel-diagram-title">Positive wheel offset, in section</title>
        <desc id="wheel-diagram-desc">A simplified wheel section with the inboard side on the left and outboard side on the right. Positive ET is the distance from the centreline to the mounting face towards the outboard side. Schematic, not to scale.</desc>
        <text className="fill-on-dark" x="55" y="27" fontSize="11" fontFamily="monospace" letterSpacing="2">INBOARD</text>
        <text className="fill-on-dark" x="385" y="27" textAnchor="end" fontSize="11" fontFamily="monospace" letterSpacing="2">OUTBOARD</text>
        <path className="stroke-line" d="M80 67 V88 H350 V67 M80 263 V242 H350 V263" fill="none" strokeWidth="12" strokeLinejoin="round" />
        <path className="stroke-subtle" d="M343 91 L282 143 V187 L343 239" fill="none" strokeWidth="16" strokeLinejoin="round" />
        <path className="stroke-on-dark" d="M215 47 V275" strokeWidth="1.5" strokeDasharray="5 6" />
        <path className="stroke-paper" d="M274 116 V218" strokeWidth="2" />
        <path className="stroke-accent" d="M215 207 H274 M215 201 V213 M274 201 V213" strokeWidth="2" />
        <text className="fill-accent" x="244" y="234" textAnchor="middle" fontSize="14" fontFamily="monospace">+ ET</text>
        <path className="stroke-on-dark" d="M274 160 H385" strokeWidth="1" />
        <text className="fill-on-dark" x="385" y="148" textAnchor="end" fontSize="11" fontFamily="monospace">MOUNTING FACE</text>
        <text className="fill-on-dark" x="215" y="300" textAnchor="middle" fontSize="11" fontFamily="monospace" letterSpacing="1">WHEEL CENTRELINE</text>
      </svg>
      <div>
        <p className="eyebrow mb-5 text-on-dark">Behind the face / Fitment essentials</p>
        <p className="text-3xl leading-tight font-bold tracking-[-0.045em] sm:text-4xl">The right position.<br /><span className="text-on-dark">Not just the right diameter.</span></p>
        <dl className="mt-7 space-y-4 border-t border-white/20 pt-6">
          {[
            ['PCD', 'Fastener count + pitch circle diameter'],
            ['ET', 'Mounting-face offset from the centreline'],
            ['Centre bore', 'The opening that locates over the hub'],
          ].map(([term, meaning]) => <div key={term} className="grid grid-cols-[6rem_1fr] gap-3 text-xs leading-6"><dt className="font-mono text-on-dark">{term}</dt><dd>{meaning}</dd></div>)}
        </dl>
      </div>
    </div>
  );
}

function GuideVisual({ guide }: { guide: Guide }) {
  return (
    <figure className="mb-12 md:mb-16">
      <div className="overflow-hidden rounded-sm">
        {guide.visual === 'tyre' ? <TyreDiagram /> : guide.visual === 'wheel' ? <WheelDiagram /> : (
          <div className="relative aspect-[4/3] bg-night sm:aspect-[21/9]">
            <Image src="/driving.jpg" alt="A view of the road on a driving journey" fill priority sizes="(max-width: 1328px) 100vw, 1264px" className="object-cover" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
            <div className="absolute right-6 bottom-7 left-6 text-white sm:bottom-10 sm:left-10"><p className="eyebrow mb-3">A routine worth keeping</p><p className="text-3xl font-bold tracking-[-0.04em] sm:text-5xl">Before the road calls.</p></div>
          </div>
        )}
      </div>
      <figcaption className="mt-3 flex gap-3 text-[11px] leading-5 text-muted"><span className="font-mono text-accent">FIG. 01</span><span>{guide.visual === 'tyre' ? 'A size code, separated into its parts. Illustration is schematic; this example is not a fitment recommendation.' : guide.visual === 'wheel' ? 'Positive offset in a simplified wheel section. Not to scale; actual wheel and spoke profiles vary.' : 'Make pressure and condition checks part of the preparation, not an afterthought.'}</span></figcaption>
    </figure>
  );
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) notFound();
  const otherGuides = guides.filter((item) => item.slug !== slug);
  const guideNumber = String(guides.indexOf(guide) + 1).padStart(2, '0');

  return (
    <main id="guide-top">
      <article className="container-shell pt-8 pb-16 md:pt-12 md:pb-24">
        <nav aria-label="Breadcrumb" className="mb-12 text-xs leading-6 text-muted">
          <ol className="flex flex-wrap items-center gap-x-3">
            <li><Link href="/" className="hover:text-accent">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/guides" className="hover:text-accent">Guides</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">{guide.topic}</li>
          </ol>
        </nav>
        <header className="mb-10 grid gap-8 lg:grid-cols-[1fr_270px] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow mb-5 flex flex-wrap items-center gap-3"><span className="text-accent">Field note {guideNumber}</span><span aria-hidden="true">/</span>{guide.category}</p>
            <h1 className="max-w-4xl text-[clamp(2.6rem,5.8vw,5rem)] leading-[1.06] font-bold tracking-[-0.06em]">{guide.title}</h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted">{guide.excerpt}</p>
          </div>
          <div className="border-t border-line pt-4 lg:mb-2">
            <p className="eyebrow">{guide.readTime}</p>
            <p className="mt-3 text-xs leading-6 text-muted">Practical knowledge for the road ahead.<br />Read alongside your vehicle handbook.</p>
          </div>
        </header>

        <GuideVisual guide={guide} />

        <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-20 xl:gap-28">
          <aside>
            <nav aria-label="On this page" className="border-t border-line pt-5 lg:sticky lg:top-28">
              <p className="eyebrow mb-5 text-muted">In this guide</p>
              <ol className="space-y-1">
                {guide.sections.map((section, index) => (
                  <li key={section.id}><a href={`#${section.id}`} className="group flex gap-3 rounded-sm py-3 text-xs leading-5 hover:text-accent"><span className="font-mono text-muted group-hover:text-accent">{String(index + 1).padStart(2, '0')}</span>{section.heading}</a></li>
                ))}
                <li><a href="#checklist" className="mt-3 flex items-center gap-3 border-t border-line pt-5 text-xs font-bold hover:text-accent"><Check size={15} aria-hidden="true" />Your quick checklist</a></li>
              </ol>
              <Link href="/guides" className="mt-8 inline-flex items-center gap-2 text-xs text-muted hover:text-accent"><ArrowLeft size={14} aria-hidden="true" />All field notes</Link>
            </nav>
          </aside>

          <div className="min-w-0 max-w-3xl">
            <p className="text-lg leading-9 tracking-[-0.015em] sm:text-xl">{guide.introduction}</p>
            <aside aria-label="The essential point" className="my-9 border-l-2 border-accent bg-surface p-6 sm:p-7">
              <p className="eyebrow mb-3 flex items-center gap-2 text-muted"><Info size={14} aria-hidden="true" />Keep this in mind</p>
              <p className="text-sm leading-7 font-semibold">{guide.takeaway}</p>
            </aside>

            {guide.sections.map((section, index) => (
              <section id={section.id} key={section.id} aria-labelledby={`${section.id}-heading`} className="border-t border-line py-8 sm:py-10">
                <p className="eyebrow mb-3 text-accent">{String(index + 1).padStart(2, '0')} / {guide.topic}</p>
                <h2 id={`${section.id}-heading`} className="mb-5 text-2xl leading-tight font-bold tracking-[-0.04em] sm:text-3xl">{section.heading}</h2>
                <div className="space-y-5 text-[15px] leading-8 text-ink">{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
                {section.list && <ul className="mt-6 space-y-3 bg-surface p-5 sm:p-6">{section.list.map((item) => <li key={item} className="flex gap-3 text-sm leading-7"><span aria-hidden="true" className="mt-3 size-1 shrink-0 rounded-full bg-accent" /><span>{item}</span></li>)}</ul>}
              </section>
            ))}

            <section id="checklist" aria-labelledby="checklist-heading" className="rounded-sm bg-tint p-6 sm:p-9">
              <p className="eyebrow mb-3 text-ink">Put it into practice</p>
              <h2 id="checklist-heading" className="text-2xl font-bold tracking-[-0.04em]">A quick check before you go.</h2>
              <ul className="mt-6 space-y-4">{guide.checklist.map((item) => <li key={item} className="flex items-start gap-3 text-sm leading-6"><Check size={17} aria-hidden="true" className="mt-1 shrink-0 text-ink" /><span>{item}</span></li>)}</ul>
            </section>

            <section aria-labelledby="shop-heading" className="mt-8 rounded-sm bg-night p-6 text-on-dark sm:p-9">
              <p className="eyebrow mb-3 text-on-dark">The next step</p>
              <h2 id="shop-heading" className="text-2xl font-bold tracking-[-0.04em]">Explore with the details in hand.</h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-on-dark">Use your approved specification to narrow the options, then confirm the exact product and fitment with a qualified installer before ordering.</p>
              <Link href={`/shop/${guide.shopCategory}`} className="btn btn-primary mt-6">{guide.shopLabel}<ArrowUpRight size={16} aria-hidden="true" /></Link>
            </section>
            <div className="mt-8 flex flex-wrap items-start justify-between gap-5 border-t border-line pt-5">
              <p className="max-w-md text-xs leading-6 text-muted">General guidance, not a vehicle-specific approval or a substitute for inspection. Follow the vehicle and component manufacturers’ instructions and applicable local rules.</p>
              <a href="#guide-top" className="inline-flex items-center gap-2 py-1 text-xs font-semibold hover:text-accent">Back to top <ArrowUp size={14} aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      </article>

      <section aria-labelledby="related-heading" className="border-t border-line bg-surface py-14 md:py-20">
        <div className="container-shell">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow mb-3 text-muted">Keep exploring</p><h2 id="related-heading" className="section-title">More for the road ahead.</h2></div><Link href="/guides" className="inline-flex items-center gap-2 text-xs font-bold hover:text-accent">All guides <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
          <div className="grid gap-5 md:grid-cols-2">
            {otherGuides.map((other) => (
              <Link key={other.slug} href={`/guides/${other.slug}`} className="group flex flex-col rounded-sm border border-line bg-paper p-7 sm:p-9">
                <p className="eyebrow mb-5 text-muted">{other.category} <span className="mx-2">/</span> {other.readTime}</p>
                <h3 className="max-w-md text-2xl leading-tight font-bold tracking-[-0.04em] group-hover:text-accent sm:text-3xl">{other.title}</h3>
                <p className="mt-4 mb-7 max-w-lg text-sm leading-7 text-muted">{other.excerpt}</p>
                <span className="mt-auto flex items-center justify-between border-t border-line pt-5 text-xs font-bold">Read the guide <ArrowUpRight size={18} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
