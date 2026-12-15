"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { CartLine } from "@/components/cart-drawer";
import { useCart } from "@/components/cart-provider";
import { formatPrice } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/whatsapp-icon";

export default function CartPage() {
  const { items, count, subtotal, checkoutCart } = useCart();

  return (
    <main className="container-shell py-12 sm:py-16">
      <nav aria-label="Breadcrumb" className="mb-10 text-xs text-muted">
        <Link href="/shop" className="hover:text-accent">Shop</Link>
        <span aria-hidden="true" className="mx-3">/</span>
        <span aria-current="page" className="text-ink">Cart</span>
      </nav>
      <p className="eyebrow text-accent">Your next setup</p>
      <h1 className="section-title mt-3">Your cart.</h1>
      {items.length === 0 ? (
        <section className="mt-10 border border-line px-6 py-16 text-center" aria-labelledby="empty-cart-title">
          <ShoppingBag aria-hidden="true" size={40} strokeWidth={1} className="mx-auto text-muted" />
          <h2 id="empty-cart-title" className="mt-6 text-2xl font-bold tracking-tight">A little room for the road ahead.</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">Your cart is empty. Explore tyres, wheels, and the finishing touches for your next setup.</p>
          <Link href="/shop" className="btn btn-dark mt-7">Continue shopping <ArrowRight aria-hidden="true" size={16} /></Link>
        </section>
      ) : (
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
          <section aria-label="Cart items" className="min-w-0">
            <p className="border-b border-line pb-4 text-xs text-muted" aria-live="polite">{count} {count === 1 ? "item" : "items"} · All prices in PKR</p>
            <div className="mt-4 space-y-3">{items.map((item) => <CartLine key={item.product.id} item={item} />)}</div>
            <Link href="/shop" className="mt-7 inline-flex items-center gap-2 text-xs font-bold hover:text-accent">
              <ArrowLeft aria-hidden="true" size={15} /> Continue shopping
            </Link>
          </section>
          <aside aria-labelledby="cart-summary-title" className="border border-line bg-surface p-6 sm:p-8">
            <h2 id="cart-summary-title" className="text-xl font-bold tracking-tight">Order summary</h2>
            <dl className="mt-6 space-y-4 text-sm" aria-live="polite" aria-atomic="true">
              <div className="flex justify-between gap-4"><dt>Subtotal</dt><dd className="font-semibold">PKR {formatPrice(subtotal)}</dd></div>
              <div className="flex justify-between gap-4"><dt>Delivery</dt><dd className="text-muted">To be confirmed</dd></div>
              <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-5 font-bold"><dt>Total <span className="block text-xs font-normal">Merchandise only</span></dt><dd>PKR {formatPrice(subtotal)}</dd></div>
            </dl>
            <p className="mt-5 text-xs leading-5 text-muted">Delivery is not calculated in this preview and is not included in the total. Prices and availability are illustrative.</p>
            <button type="button" onClick={checkoutCart} className="btn btn-whatsapp mt-6 w-full"><WhatsAppIcon className="size-5" />Place order on WhatsApp</button>
            <p className="mt-4 text-center text-xs leading-5 text-muted">Review your request and press Send in WhatsApp. The team must confirm pricing and availability.</p>
          </aside>
        </div>
      )}
    </main>
  );
}
