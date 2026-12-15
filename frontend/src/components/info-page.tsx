import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { business } from "@/lib/business";

export type PolicySection = {
  id: string;
  title: string;
  content: ReactNode;
};

type InfoPageProps = {
  category: string;
  title: string;
  introduction: string;
  sections: PolicySection[];
  related: { href: string; label: string }[];
};

export function InfoPage({ category, title, introduction, sections, related }: InfoPageProps) {
  return (
    <main className="bg-background text-ink">
      <header className="container-shell pb-12 pt-14 sm:pb-16 sm:pt-20">
        <Link href="/faq" className="eyebrow inline-flex items-center gap-2 text-muted hover:text-accent">
          Customer care <span aria-hidden="true">/</span> {category}
        </Link>
        <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-8xl">{title}</h1>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted">{introduction}</p>
        <div className="mt-9 flex max-w-3xl items-start gap-3 border-l-2 border-accent bg-surface px-5 py-4">
          <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
          <div>
            <p className="text-sm font-semibold">Online store preview • not a purchase policy</p>
            <p className="mt-1 text-sm leading-6 text-muted">{business.name} is a real business in {business.address}. These pages describe the online storefront and WhatsApp request flow. No payment is collected here and requests are not confirmed orders. Confirm pricing, delivery and purchase terms directly with the team.</p>
          </div>
        </div>
      </header>

      <div className="container-shell grid gap-10 border-t border-line pb-20 pt-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-20 lg:pb-28">
        <aside>
          <nav aria-label="On this page" className="lg:sticky lg:top-28">
            <p className="eyebrow mb-5 flex items-center gap-3 text-muted">On this page <ArrowDown size={13} aria-hidden="true" /></p>
            <ol className="space-y-3">
              {sections.map((section, index) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="group flex gap-3 text-sm leading-6 hover:text-accent">
                    <span className="font-mono text-xs leading-6 text-muted">{String(index + 1).padStart(2, "0")}</span>
                    <span className="underline-offset-4 group-hover:underline">{section.title}</span>
                  </a>
                </li>
              ))}
            </ol>
            <p className="mt-8 max-w-xs text-xs leading-5 text-muted">Questions about a purchase or service? Call <a href={business.phoneHref} className="underline underline-offset-4 hover:text-accent">{business.phone}</a> or <Link href="/contact" className="underline underline-offset-4 hover:text-accent">prepare an inquiry</Link>.</p>
          </nav>
        </aside>

        <div className="max-w-3xl">
          {sections.map((section, index) => (
            <section id={section.id} key={section.id} className="scroll-mt-28 border-b border-line pb-9 [&+section]:pt-9">
              <div className="mb-4 flex items-baseline gap-4">
                <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
                <h2 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">{section.title}</h2>
              </div>
              <div className="space-y-4 text-[15px] leading-7 text-muted [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-accent [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">{section.content}</div>
            </section>
          ))}
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
            {related.map((link) => (
              <Link key={link.href} href={link.href} className="inline-flex items-center gap-2 text-sm font-semibold hover:text-accent">{link.label}<ArrowUpRight size={16} aria-hidden="true" /></Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
