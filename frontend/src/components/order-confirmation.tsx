"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Copy, Phone } from "lucide-react";
import { submitCheckout } from "@/lib/api";
import { useCart } from "@/components/cart-provider";
import { business } from "@/lib/business";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { formatPrice } from "@/lib/utils";
import { buildOrderMessage, buildWhatsAppUrl, createOrderReference, normalizeWhatsAppNumber, provinces, validateCustomer, type CustomerDetails, type OrderItem } from "@/lib/whatsapp";

const initialCustomer: CustomerDetails = { name: "", phone: "", address: "", city: "", province: "" };
const fields: { key: keyof CustomerDetails; label: string; autoComplete: string; maxLength: number; placeholder: string }[] = [
  { key: "name", label: "Name", autoComplete: "name", maxLength: 100, placeholder: "Enter your name" },
  { key: "phone", label: "Phone number", autoComplete: "tel", maxLength: 24, placeholder: "03XXXXXXXXX" },
  { key: "address", label: "Delivery address", autoComplete: "street-address", maxLength: 500, placeholder: "Enter your address" },
  { key: "city", label: "City", autoComplete: "address-level2", maxLength: 100, placeholder: "Enter your city" },
  { key: "province", label: "Province", autoComplete: "address-level1", maxLength: 100, placeholder: "Select" },
];
type Prepared = { signature: string; reference: string; message: string; url: string | null };

export function OrderConfirmation({ items, onBack, showHeading = true }: { items: OrderItem[]; onBack?: () => void; showHeading?: boolean }) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const previewRef = useRef<HTMLTextAreaElement>(null);
  const previewDetails = useRef<HTMLDetailsElement>(null);
  const { clearCart, checkoutSelection } = useCart();
  const [customer, setCustomer] = useState<CustomerDetails>(initialCustomer);
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerDetails, string>>>({});
  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState("");
  const [failure, setFailure] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const number = normalizeWhatsAppNumber(business.whatsappNumber);
  const signature = JSON.stringify({ customer, items });
  const current = prepared?.signature === signature ? prepared : null;
  const units = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + Math.round(item.product.price) * item.quantity, 0);
  const validItems = items.length > 0 && items.every(({ product, quantity }) => Number.isSafeInteger(quantity) && quantity > 0 && Number.isFinite(product.price) && product.price >= 0) && Number.isSafeInteger(total);

  function update(key: keyof CustomerDetails, value: string) {
    setCustomer((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setPrepared(null);
    setIdempotencyKey(null);
    setStatus("");
    setFailure("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateCustomer(customer);
    setErrors(nextErrors);
    setFailure("");
    setStatus("");
    const firstInvalid = fields.find(({ key }) => nextErrors[key]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid.key}"]`)?.focus();
      return;
    }
    if (!validItems) {
      setFailure("Please check your products and quantities.");
      return;
    }
    setIsSubmitting(true);
    try {
      const deliveryAddress = [customer.address.trim(), customer.city.trim(), customer.province.trim()]
        .filter(Boolean)
        .join(", ");
      const requestKey = idempotencyKey ?? crypto.randomUUID();
      setIdempotencyKey(requestKey);
      const response = await submitCheckout({
        customer_name: customer.name.trim(),
        customer_phone: customer.phone.trim(),
        delivery_address: deliveryAddress,
        items: items.map(({ product, quantity }) => ({
          product_id: product.id,
          qty: quantity,
        })),
      }, requestKey);
      const reference = response.order_number || current?.reference || createOrderReference();
      const message =
        response.message ||
        buildOrderMessage({ reference, customer, items, origin: window.location.origin });
      const url = response.whatsapp_url || (number ? buildWhatsAppUrl(number, message) : null);
      setPrepared({ signature, reference, message, url });
      if (checkoutSelection?.source !== "product") {
        clearCart();
      }
      if (url) {
        window.location.assign(url);
      } else {
        setStatus("Order created. Use the details below to continue.");
      }
    } catch (error) {
      setFailure(error instanceof Error ? error.message : "We could not submit your order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function copyDetails() {
    if (!current) return;
    try {
      await navigator.clipboard.writeText(current.message);
      setStatus("Order details copied. Nothing has been sent.");
    } catch {
      if (previewDetails.current) previewDetails.current.open = true;
      previewRef.current?.focus();
      previewRef.current?.select();
      setStatus("Use your device’s Copy command to copy the selected message.");
    }
  }

  return (
    <section className="space-y-5 text-dialog-ink" aria-label="Order details and delivery information">
      {showHeading && <h2 className="text-lg font-medium tracking-tight">Delivery details</h2>}
      <details className="rounded-xl border border-[#e3e5e9] bg-[#f7f8fa]">
        <summary className="flex min-h-13 list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
          <span className="sr-only">Review products</span>
          <span className="text-[13px] text-muted">{units} {units === 1 ? "item" : "items"}</span>
          <span className="text-base font-medium text-accent">{validItems ? `${formatPrice(total)} PKR` : "Check products"}</span>
        </summary>
        <ul className="space-y-3 border-t border-[#e3e5e9] px-4 py-3">{items.map(({ product, quantity }, index) => <li key={`${product.id}-${index}`} className="flex justify-between gap-3 text-xs"><span>{product.brand} {product.name}<span className="mt-1 block text-[10px] text-muted">{product.size} · Qty {quantity} · PKR {formatPrice(Math.round(product.price))} each</span></span><span className="shrink-0">PKR {formatPrice(Math.round(product.price) * quantity)}</span></li>)}</ul>
      </details>
      {!number && <p role="note" className="text-xs leading-5 text-muted">WhatsApp ordering is not configured yet. Prepare your details or <a href={business.phoneHref} className="inline-flex items-center gap-1 underline underline-offset-2"><Phone size={11} />call {business.phone}</a>.</p>}
      <form ref={formRef} noValidate onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 min-[360px]:grid-cols-2">
          {fields.map(({ key, label, autoComplete, maxLength, placeholder }) => {
            const inputId = `${id}-${key}`;
            const shared = {
              id: inputId, name: key, required: true, autoComplete, value: customer[key],
              onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => update(key, event.target.value),
              "aria-invalid": Boolean(errors[key]),
              "aria-label": key === "province" ? "Province / territory" : undefined,
              "aria-describedby": errors[key] ? `${inputId}-error` : undefined,
              className: "order-field",
            };
            return <div key={key} className={key === "address" ? "min-[360px]:col-span-2" : ""}>
              <label htmlFor={inputId} className="mb-1.5 block text-[13px]">{label}</label>
              {key === "province" ? <select {...shared}><option value="">Select</option>{provinces.map((province) => <option key={province} value={province}>{province}</option>)}</select> : key === "address" ? <textarea {...shared} rows={2} minLength={10} maxLength={maxLength} placeholder={placeholder} className={`${shared.className} block resize-y`} /> : <input {...shared} type={key === "phone" ? "tel" : "text"} inputMode={key === "phone" ? "tel" : "text"} onBlur={() => { if (key === "phone" && customer.phone) setErrors((previous) => ({ ...previous, phone: validateCustomer(customer).phone })); }} minLength={key === "phone" ? undefined : 2} maxLength={maxLength} placeholder={placeholder} />}
              {errors[key] && <p id={`${inputId}-error`} className="mt-1.5 text-[11px] leading-4 text-accent">{errors[key]}</p>}
            </div>;
          })}
        </div>
        <button type="submit" disabled={!validItems || isSubmitting} className={`btn w-full rounded-xl! text-[13px]! font-medium! ${number ? "btn-whatsapp" : "btn-dark"}`}>{number && <WhatsAppIcon className="size-4" />}{isSubmitting ? "Submitting order..." : number ? "Order on WhatsApp" : "Prepare order details"}</button>
        {failure && <p role="alert" className="text-xs text-accent">{failure}</p>}
      </form>
      <div className="flex items-start justify-between gap-4 text-[10px] leading-4 text-muted">
        {onBack && <button type="button" onClick={onBack} aria-label="Back to products" className="inline-flex shrink-0 items-center gap-1 py-0.5 hover:text-ink"><ArrowLeft size={12} />Back</button>}
        <p className={onBack ? "max-w-78 text-right" : "w-full text-center"}>Your details open in WhatsApp; review and press Send. <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Privacy</Link></p>
      </div>
      {current && <section className="space-y-3 border-t border-[#e3e5e9] pt-3" aria-labelledby={`${id}-ready`}>
        <h3 id={`${id}-ready`} className="text-xs font-medium" role="status">Your request is ready — not sent or confirmed.</h3>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          {current.url && <a href={current.url} target="_blank" rel="noopener noreferrer" className="font-medium text-[#178c46] underline underline-offset-3">Continue to WhatsApp</a>}
          <button type="button" onClick={copyDetails} className="inline-flex items-center gap-1.5 text-muted hover:text-ink"><Copy size={12} />Copy order details</button>
        </div>
        <details ref={previewDetails}>
          <summary className="text-[11px] text-muted underline underline-offset-3">View message</summary>
          <label htmlFor={`${id}-preview`} className="sr-only">Prepared message preview</label>
          <textarea ref={previewRef} id={`${id}-preview`} readOnly value={current.message} rows={8} className="order-field mt-2 resize-y text-xs! leading-5!" />
        </details>
      </section>}
      {status && <p role="status" className="text-xs leading-5 text-muted">{status}</p>}
    </section>
  );
}
