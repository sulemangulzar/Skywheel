"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, FileText, Phone } from "lucide-react";
import { business, serviceGroups } from "@/lib/business";

type Fields = { name: string; email: string; topic: string; vehicle: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;
const initialFields: Fields = { name: "", email: "", topic: serviceGroups[0].services[0], vehicle: "", message: "" };
const inputClass = "mt-2 block w-full rounded-sm border border-line bg-transparent px-4 py-3 text-base text-ink outline-none placeholder:text-subtle focus:border-ink focus:ring-2 focus:ring-ink/20 aria-[invalid=true]:border-accent";

export function ContactForm() {
  const [fields, setFields] = useState<Fields>(initialFields);
  const [errors, setErrors] = useState<Errors>({});
  const [brief, setBrief] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const briefRef = useRef<HTMLTextAreaElement>(null);

  function update(field: keyof Fields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setBrief(null);
    setCopyStatus("");
  }

  function prepareInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Errors = {};
    if (!fields.name.trim()) nextErrors.name = "Please enter your name.";
    if (fields.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) nextErrors.email = "Please enter a valid email address or leave it blank.";
    if (fields.message.trim().length < 20) nextErrors.message = "Please add at least 20 characters so your inquiry has enough detail.";
    setErrors(nextErrors);
    setCopyStatus("");
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      setBrief(null);
      formRef.current?.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus();
      return;
    }
    setBrief(`Hello ${business.name},\n\n${fields.message.trim()}\n\nTopic: ${fields.topic}\nVehicle / equipment: ${fields.vehicle.trim() || "Not provided"}\n\nFrom: ${fields.name.trim()}${fields.email.trim() ? `\nContact email: ${fields.email.trim()}` : ""}\n\nThis inquiry does not place an order or confirm a booking.`);
  }

  async function copyInquiry() {
    if (!brief) return;
    try {
      await navigator.clipboard.writeText(brief);
      setCopyStatus("Inquiry copied. Paste it into your chosen social channel and send it yourself.");
    } catch {
      briefRef.current?.focus();
      briefRef.current?.select();
      setCopyStatus("Automatic copying is unavailable. Select the inquiry below and use your device’s Copy command, then paste it into your chosen channel.");
    }
  }

  return (
    <form ref={formRef} onSubmit={prepareInquiry} noValidate className="space-y-6">
      <p className="text-xs text-muted">Fields marked * are required.</p>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="text-sm font-medium">Your name *</label>
          <input id="contact-name" name="name" autoComplete="name" required maxLength={100} value={fields.name} onChange={(event) => update("name", event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} className={inputClass} placeholder="Full name" />
          {errors.name && <p id="name-error" className="mt-2 text-sm text-accent">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="contact-email" className="text-sm font-medium">Email address <span className="font-normal text-muted">(optional)</span></label>
          <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={160} value={fields.email} onChange={(event) => update("email", event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} className={inputClass} placeholder="Only if you want it in your brief" />
          {errors.email && <p id="email-error" className="mt-2 text-sm text-accent">{errors.email}</p>}
        </div>
      </div>
      <div>
        <label htmlFor="contact-topic" className="text-sm font-medium">What’s on your mind?</label>
        <select id="contact-topic" name="topic" value={fields.topic} onChange={(event) => update("topic", event.target.value)} className={inputClass}>
          {serviceGroups.map((group) => <optgroup key={group.id} label={group.title}>{group.services.map((service) => <option key={service}>{service}</option>)}</optgroup>)}
          <option>Something else</option>
        </select>
      </div>
      <div>
        <label htmlFor="contact-vehicle" className="text-sm font-medium">Vehicle or equipment details <span className="font-normal text-muted">(optional)</span></label>
        <input id="contact-vehicle" name="vehicle" maxLength={180} value={fields.vehicle} onChange={(event) => update("vehicle", event.target.value)} className={inputClass} placeholder="e.g. car model and tyre size, or your power needs" />
      </div>
      <div>
        <label htmlFor="contact-message" className="text-sm font-medium">Your message *</label>
        <textarea id="contact-message" name="message" required minLength={20} maxLength={1600} rows={6} value={fields.message} onChange={(event) => update("message", event.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={`message-help${errors.message ? " message-error" : ""}`} className={`${inputClass} resize-y`} placeholder="Tell us what you’re considering and what you’d like to know." />
        <div id="message-help" className="mt-2 flex justify-between gap-4 text-xs leading-5 text-muted"><span>Please don’t include payment details, passwords or identity documents.</span><span className="shrink-0 font-mono">{fields.message.length}/1600</span></div>
        {errors.message && <p id="message-error" className="mt-2 text-sm text-accent">{errors.message}</p>}
      </div>
      <p className="text-xs leading-6 text-muted">Your entries stay in this page’s memory until you leave or reload. Copying puts the brief on your device’s clipboard; nothing is sent by this form. If you paste it into another service, that service’s privacy rules apply. Read our <Link href="/privacy" className="underline underline-offset-4 hover:text-accent">privacy notice</Link>.</p>
      <button type="submit" className="btn btn-dark w-full sm:w-auto">Prepare inquiry <FileText size={17} aria-hidden="true" /></button>
      <p role="status" className="text-sm font-medium">{brief ? "Your inquiry is ready." : ""}</p>
      {brief && (
        <section aria-labelledby="inquiry-result-title" className="rounded-sm border border-line bg-tint p-5 sm:p-6">
          <div className="flex items-start gap-3"><Check size={20} className="mt-0.5 shrink-0 text-ink" aria-hidden="true" /><div><h3 id="inquiry-result-title" className="text-lg font-semibold tracking-tight">Review your inquiry.</h3><p className="mt-2 text-sm leading-6 text-muted">Nothing has been sent. Copy this brief and send it yourself through a supplied social channel, or use it as a reference when you call.</p></div></div>
          <label htmlFor="inquiry-brief" className="mt-5 block text-sm font-medium">Your prepared inquiry</label>
          <textarea ref={briefRef} id="inquiry-brief" readOnly value={brief} rows={12} className={`${inputClass} resize-y bg-paper text-sm leading-7`} />
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={copyInquiry} className="btn btn-dark">Copy inquiry <Copy size={16} aria-hidden="true" /></button>
            <a href={business.phoneHref} className="btn btn-outline"><Phone size={16} aria-hidden="true" />Call {business.phone}</a>
          </div>
          <p role="status" className="mt-3 text-sm leading-6 text-muted">{copyStatus}</p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
            {[{ label: "Instagram", href: business.instagramUrl }, { label: "Facebook", href: business.facebookUrl }, { label: "TikTok", href: business.tiktokUrl }].map((social) => <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold hover:text-accent">{social.label}<ArrowUpRight size={15} aria-hidden="true" /></a>)}
          </div>
          <p className="mt-4 text-xs leading-5 text-muted">You can also select and copy the text manually. Opening a social link does not attach or send your inquiry.</p>
        </section>
      )}
    </form>
  );
}
