"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart, type CartItem } from "@/components/cart-provider";
import { ProductVisual } from "@/components/product-visual";
import { OrderConfirmation } from "@/components/order-confirmation";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { fetchAllPublicProducts } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { LoadingOverlay } from "@/components/loading-shimmer";

export function CartLine({ item, onNavigate }: { item: CartItem; onNavigate?: () => void }) {
  const { updateQuantity, removeItem } = useCart();
  return (
    <div className="grid grid-cols-[56px_minmax(0,1fr)_30px] gap-3 rounded-xl border border-[#e6e7eb] bg-[#f7f8fa] p-3 sm:grid-cols-[64px_minmax(0,1fr)_32px]">
      <Link onClick={onNavigate} href={`/product/${item.product.slug}`} className="flex h-18 items-center self-start overflow-hidden rounded-lg border border-[#e6e7eb] bg-white sm:h-19" aria-label={`View ${item.product.name}`}><ProductVisual product={item.product} /></Link>
      <div className="min-w-0">
        <Link onClick={onNavigate} href={`/product/${item.product.slug}`} className="block text-[13px] font-normal leading-snug tracking-tight hover:text-accent">{item.product.brand} {item.product.name}</Link>
        <p className="mt-1 text-[11px] text-muted">{formatPrice(item.product.price)} PKR <span className="text-[10px]">· {item.product.size}</span></p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex h-8 items-center rounded-md border border-line bg-white">
            <button type="button" className="flex size-8 items-center justify-center disabled:opacity-30" aria-label={`Decrease ${item.product.name} quantity`} disabled={item.quantity <= 1} onClick={() => updateQuantity(item.product.id, item.quantity - 1)}><Minus size={12} /></button>
            <span className="w-6 text-center text-xs" aria-label={`Quantity ${item.quantity}`}>{item.quantity}</span>
            <button type="button" className="flex size-8 items-center justify-center disabled:opacity-30" aria-label={`Increase ${item.product.name} quantity`} disabled={item.quantity >= 20} onClick={() => updateQuantity(item.product.id, item.quantity + 1)}><Plus size={12} /></button>
          </div>
          <span className="text-xs font-medium text-accent sm:text-sm">{formatPrice(item.product.price * item.quantity)} PKR</span>
        </div>
      </div>
      <button type="button" aria-label={`Remove ${item.product.name} from cart`} onClick={() => removeItem(item.product.id)} className="flex size-8 items-center justify-center self-center rounded-lg bg-accent/8 text-accent hover:bg-accent/15"><Trash2 size={15} /></button>
    </div>
  );
}

export function CartDrawer() {
  const { items, count, subtotal, isOpen, setIsOpen, checkoutSelection, checkoutCart, backToCart } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [checkingStock, setCheckingStock] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);
  const orderItems = checkoutSelection?.source === "product" ? checkoutSelection.items : items;
  useEffect(() => {
    if (isOpen) {
      dialog.current?.showModal();
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = previous; };
    }
    dialog.current?.close();
  }, [isOpen]);
  useEffect(() => {
    if (!isOpen) return;
    if (content.current) content.current.scrollTop = 0;
    if (checkoutSelection) title.current?.focus();
  }, [isOpen, checkoutSelection]);
  useEffect(() => {
    setStockError(null);
  }, [items, isOpen]);

  async function handleCheckoutCart() {
    setCheckingStock(true);
    setStockError(null);
    try {
      const liveProducts = await fetchAllPublicProducts();
      for (const item of items) {
        const match = liveProducts.find((p) => p.id === item.product.id);
        if (match && !match.in_stock) {
          setStockError(`${item.product.name} is currently out of stock.`);
          return;
        }
      }
      checkoutCart();
    } catch {
      checkoutCart();
    } finally {
      setCheckingStock(false);
    }
  }

  const close = () => setIsOpen(false);
  const empty = checkoutSelection ? orderItems.length === 0 : items.length === 0;
  return (
    <dialog ref={dialog} className="cart-dialog" aria-labelledby="cart-title" onCancel={(event) => { event.preventDefault(); close(); }} onClose={close} onClick={(event) => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close();
    }}>
      <div className="cart-dialog-shell">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3"><span className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-white ${checkoutSelection ? 'bg-[#178c46]' : 'bg-ink'}`}>{checkoutSelection ? <WhatsAppIcon className="size-5" /> : <ShoppingBag size={17} />}</span><h2 ref={title} tabIndex={-1} id="cart-title" className="text-base font-medium tracking-[-.025em] focus:outline-none">{checkoutSelection ? "Confirm order" : "Your cart"}</h2>{!checkoutSelection && <span className="rounded-full bg-accent/8 px-2.5 py-0.5 text-xs font-semibold text-accent">{count}</span>}</div>
          <button type="button" autoFocus aria-label={checkoutSelection ? "Close order confirmation" : "Close cart"} onClick={close} className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-ink"><X size={19} /></button>
        </div>
        <div ref={content} className="cart-dialog-content relative p-4 sm:p-6">
          {checkingStock && <LoadingOverlay label="Checking stock" />}
          {empty ? <div className="flex flex-col items-center justify-center py-10 text-center"><ShoppingBag size={36} strokeWidth={1} className="text-subtle" /><h3 className="mt-5 text-2xl font-bold tracking-tight">Room for your next upgrade.</h3><p className="mt-3 max-w-65 text-sm leading-relaxed text-muted">Your cart is empty. Let’s find something for the road ahead.</p><Link href="/shop" onClick={close} className="btn btn-dark mt-6">Explore the collection <ArrowRight size={16} /></Link></div> : checkoutSelection ? isOpen && <OrderConfirmation items={orderItems} showHeading={false} onBack={checkoutSelection.source === "product" ? close : backToCart} /> : <div className="space-y-3">{items.map((item) => <CartLine key={item.product.id} item={item} onNavigate={close} />)}</div>}
        </div>
        {!empty && !checkoutSelection && <div className="shrink-0 border-t border-[#eceef1] px-5 py-5 sm:px-6">
          <div className="flex items-center justify-between gap-3"><span className="text-sm text-muted">Grand total <span className="text-[10px]">/ products only</span></span><strong className="text-lg font-medium tracking-tight">{formatPrice(subtotal)} PKR</strong></div>
          {stockError && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-accent">{stockError}</p>}
          <button type="button" disabled={checkingStock} onClick={handleCheckoutCart} className="btn btn-whatsapp mt-4 w-full rounded-xl! text-[13px]! font-medium!"><WhatsAppIcon className="size-5" />{checkingStock ? "Checking stock…" : "Place order on WhatsApp"}</button>

        </div>}
      </div>
    </dialog>
  );
}
