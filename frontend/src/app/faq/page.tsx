import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { business, serviceGroups } from "@/lib/business";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: `Answers about ${business.name} in Gujrat: services, location, contact details and manually confirmed WhatsApp order requests.`,
};

const questions = [
  { title: "What services does SkyWheel Gujrat offer?", category: "Our services", answer: <><p>{business.name} provides oil, lube and filter service alongside car care and power solutions.</p>{serviceGroups.map((group) => <p key={group.id}><strong>{group.title}</strong> {group.services.join(", ")}.</p>)}<p>Explore the <Link href="/services">services page</Link>, then call to discuss your needs and confirm availability.</p></> },
  { title: "Where are you, and how can I get in touch?", category: "Visit & contact", answer: <p>Find {business.name} in {business.address}. Call <a href={business.phoneHref}>{business.phone}</a> to discuss your visit or open <a href={business.mapsUrl} target="_blank" rel="noopener noreferrer">Maps for directions</a>. Our <Link href="/contact">contact page</Link> also links to the supplied Instagram, Facebook and TikTok profiles. Confirm opening hours directly before travelling.</p> },
  { title: "Can I place an order or book a service online?", category: "Order requests", answer: <p>The business is real. From the cart or a single product, checkout prepares a free WhatsApp click-to-chat order request. Enter your name, phone, delivery address, city and province to preview a local request reference, product links, quantities, unit prices and total. When a verified WhatsApp number is configured, continuing opens WhatsApp with the request; you must press Send there. The business must confirm pricing, stock and delivery manually. No order is created automatically, stock reserved, payment collected or appointment booked. Until configured, checkout offers a local preview and call fallback, with no external WhatsApp link. <Link href="/shop">Catalog data remains illustrative</Link>.</p> },
  { title: "What should I include in a car-care inquiry?", category: "Car care", answer: <p>Share your vehicle’s make, model and year, the service you need and any symptoms or recent work. For tyres, include the current sidewall size, but check it against the vehicle handbook or tyre placard. Size, load index and speed rating all matter; have a qualified fitter confirm compatibility before buying or fitting.</p> },
  { title: "What should I know before choosing a power setup?", category: "Batteries & power", answer: <p>Note which equipment you want to power, its ratings, your backup needs and any existing battery, UPS or inverter specifications. Discuss compatibility with the team before choosing. Capacity, installation arrangements, availability and any product warranty need to be confirmed for your particular setup; this site does not calculate or approve a system design.</p> },
  { title: "Are the online prices and delivery options confirmed?", category: "Pricing & shipping", answer: <p>No. Catalog prices in PKR, stock labels and request totals are illustrative, not quotations or delivery commitments. Sending a WhatsApp request does not confirm them. Call <a href={business.phoneHref}>{business.phone}</a> for actual pricing and to ask whether collection or delivery can be arranged. No delivery coverage, rate or timeline is established by the <Link href="/shipping">shipping guidance</Link>.</p> },
  { title: "What are the return and warranty terms?", category: "Before purchasing", answer: <p>Confirm the terms for your specific product or service directly with the team before purchasing. This site does not establish a return window, warranty or refund promise. Inspect goods and verify compatibility before installation; do not use anything that appears damaged or unsafe. The <Link href="/returns">returns page</Link> is guidance for manually confirmed purchases, not the business’s confirmed purchase policy, and does not replace applicable legal rights.</p> },
  { title: "Does the inquiry form send my message?", category: "Your privacy", answer: <p>No. It prepares a brief in this page’s memory. You can copy it to your device’s clipboard, then paste and send it yourself through a supplied social channel, or refer to it on a call. Opening a social link does not attach the brief. This contact inquiry form is separate from WhatsApp checkout. The cart retains only product IDs and quantities in browser local storage; inquiry fields are not saved there or submitted by the form. WhatsApp checkout fields stay in page memory until you choose to continue to WhatsApp, when personal and order details pass in the URL to WhatsApp/Meta. Copying requires an explicit click. Opening WhatsApp is not proof of sending and does not automatically clear the cart. See the <Link href="/privacy">privacy notice</Link> for details.</p> },
];

export default function FaqPage() {
  return (
    <main className="bg-background text-ink">
      <header className="container-shell pb-12 pt-14 sm:pb-16 sm:pt-20">
        <p className="eyebrow text-muted">A little clarity / Customer care</p>
        <h1 className="mt-6 text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-8xl">Good questions.<br />Straight answers<span className="text-accent">.</span></h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted">From the numbers on your sidewall to what happens next. Here are the things worth knowing.</p>
      </header>
      <div className="container-shell grid gap-9 border-t border-line pb-20 pt-9 lg:grid-cols-[240px_1fr] lg:gap-20 lg:pb-28">
        <aside>
          <p className="eyebrow text-muted">The essentials / 08 questions</p>
          <p className="mt-5 max-w-xs text-sm leading-6 text-muted">Real services in Gujrat. Illustrative catalog data and manually confirmed WhatsApp order requests. Confirm pricing, availability and arrangements directly with the team.</p>
          <Link href="/contact" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold hover:text-accent">Have another question? <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </aside>
        <div>
          {questions.map((question, index) => (
            <details key={question.title} className="group border-b border-line first:border-t">
              <summary className="flex cursor-pointer list-none items-center gap-4 py-6 outline-none transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink sm:gap-6 [&::-webkit-details-marker]:hidden">
                <span className="shrink-0 font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
                <h2 className="flex-1 text-lg font-medium leading-snug tracking-[-0.025em] sm:text-xl">{question.title}</h2>
                <Plus size={19} aria-hidden="true" className="shrink-0 text-muted transition-transform group-open:rotate-45 motion-reduce:transition-none" />
              </summary>
              <div className="pb-7 pl-8 pr-5 sm:pl-10 sm:pr-12">
                <p className="eyebrow mb-3 text-muted">{question.category}</p>
                <div className="max-w-2xl space-y-3 text-[15px] leading-7 text-muted [&_a]:font-medium [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-accent">{question.answer}</div>
              </div>
            </details>
          ))}
          <div className="mt-10 flex flex-wrap gap-3"><Link href="/services" className="btn btn-dark">Explore our services <ArrowUpRight size={16} aria-hidden="true" /></Link><Link href="/contact" className="btn btn-outline">Prepare an inquiry</Link></div>
        </div>
      </div>
    </main>
  );
}
