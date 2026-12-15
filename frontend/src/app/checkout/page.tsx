"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { OrderConfirmation } from "@/components/order-confirmation";

export default function CheckoutPage() {
  const { items } = useCart();
  return <main className="container-shell py-10 sm:py-16">
    <div className="mx-auto max-w-2xl">
      <Link href="/cart" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold hover:text-accent"><ArrowLeft size={15} />Back to cart</Link>
      <p className="eyebrow text-muted">A conversation, then confirmation</p>
      <h1 className="section-title mt-3">WhatsApp checkout.</h1>
      <p className="mt-4 max-w-lg text-sm leading-7 text-muted">Prepare your request and send it to the team through WhatsApp. No online payment or automatic order confirmation.</p>
      {items.length ? <div className="mt-8 rounded-2xl border border-line bg-white p-5 sm:p-8"><OrderConfirmation items={items} showHeading={false} /></div> : <section className="mt-8 rounded-xl border border-line bg-white px-6 py-14 text-center"><ShoppingBag size={36} strokeWidth={1} className="mx-auto text-muted" /><h2 className="mt-5 text-2xl font-semibold tracking-tight">Your cart is empty.</h2><p className="mt-3 text-sm text-muted">Add a product to your cart, or buy directly from its product page.</p><Link href="/shop" className="btn btn-dark mt-6">Continue shopping <ArrowRight size={16} /></Link></section>}
    </div>
  </main>;
}
