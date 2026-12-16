'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronRight, Info, Minus, Plus, ShoppingBag, Truck, Wrench, ZoomIn, ZoomOut } from 'lucide-react';
import { useCart } from '@/components/cart-provider';
import { ProductVisual } from '@/components/product-visual';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { ProductCard } from '@/components/product-card';
import { categories, type Product } from '@/lib/products';
import { fetchAllPublicProducts } from '@/lib/api';
import { formatPrice } from '@/lib/utils';

export function ProductDetails({ product, relatedProducts }: { product: Product; relatedProducts: Product[] }) {
  const { addItem, checkoutProduct } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [checkingStock, setCheckingStock] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);
  const collection = categories.find((item) => item.slug === product.category);
  const collectionName = collection?.name ?? 'Shop';
  const collectionHref = collection ? `/shop/${product.category}` : '/shop';
  const total = quantity * product.price;

  function changeQuantity(value: number) {
    setStockError(null);
    setQuantity(Math.min(20, Math.max(1, Number.isFinite(value) ? Math.floor(value) : 1)));
  }

  async function verifyStockAndRun(action: () => void) {
    setCheckingStock(true);
    setStockError(null);
    try {
      const liveProducts = await fetchAllPublicProducts();
      const match = liveProducts.find((p) => p.id === product.id);
      if (match && !match.in_stock) {
        setStockError(`${product.name} is currently out of stock.`);
        return;
      }
      action();
    } catch {
      action();
    } finally {
      setCheckingStock(false);
    }
  }

  return (
    <main className="bg-background text-ink">
      <div className="container-shell pt-6 pb-14 sm:pt-8 sm:pb-20">
        <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[11px] text-muted sm:mb-10">
          <Link href="/" className="hover:text-ink">Home</Link><ChevronRight size={11} aria-hidden="true" />
          <Link href="/shop" className="hover:text-ink">Shop</Link><ChevronRight size={11} aria-hidden="true" />
          <Link href={collectionHref} className="hover:text-ink">{collectionName}</Link><ChevronRight size={11} aria-hidden="true" />
          <span aria-current="page" className="text-ink">{product.name}</span>
        </nav>

        <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <div>
            <div className="relative aspect-square overflow-hidden rounded-[6px] border border-line bg-surface">
              <div className="absolute inset-x-5 top-5 z-10 flex items-start justify-between gap-3 sm:inset-x-7 sm:top-7">
                <span className="font-mono text-[10px] uppercase tracking-[0.17em] text-muted">SkyWheel / {collectionName}</span>
                {product.badge && <span className="max-w-[45%] rounded-[3px] border border-line bg-paper/95 px-2.5 py-1.5 text-right font-mono text-[9px] uppercase tracking-wider text-muted">{product.badge}</span>}
              </div>
              <div className={`flex h-full w-full items-center justify-center p-5 transition-transform duration-500 sm:p-9 ${zoomed ? 'scale-[1.5]' : 'scale-100'}`}>
                <ProductVisual product={product} />
              </div>
              <span className="absolute bottom-6 left-5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted sm:left-7">{zoomed ? 'Detail study / 02' : 'Product study / 01'}</span>
              <button type="button" aria-label={zoomed ? 'Show full product illustration' : 'Zoom into product illustration'} aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)} className="absolute right-5 bottom-5 flex size-10 items-center justify-center rounded-[4px] border border-line bg-paper text-ink transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">{zoomed ? <ZoomOut size={18} aria-hidden="true" /> : <ZoomIn size={18} aria-hidden="true" />}</button>
            </div>
            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="flex gap-2" role="group" aria-label="Product illustration view">
                <button type="button" onClick={() => setZoomed(false)} aria-pressed={!zoomed} className={`rounded-[4px] border px-3 py-2 text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${!zoomed ? 'border-ink bg-ink text-white' : 'border-line text-muted hover:border-ink'}`}>Full view</button>
                <button type="button" onClick={() => setZoomed(true)} aria-pressed={zoomed} className={`rounded-[4px] border px-3 py-2 text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${zoomed ? 'border-ink bg-ink text-white' : 'border-line text-muted hover:border-ink'}`}>Details</button>
              </div>
              <p className="text-right text-[10px] text-muted">Illustrative render.<br className="sm:hidden" /> Actual appearance may vary.</p>
            </div>
          </div>

          <div className="lg:pt-2">
            <div className="mb-4 flex items-center justify-between gap-4">
              <Link href={`/shop/${product.category}?brand=${encodeURIComponent(product.brand)}`} className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted underline-offset-4 hover:underline">{product.brand}</Link>
              <span className={`inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider ${product.inStock ? 'text-ink' : 'text-accent'}`}><span aria-hidden="true" className={`size-1.5 rounded-full ${product.inStock ? 'bg-[#617b52]' : 'bg-accent'}`} />{product.inStock ? 'In stock · sample' : 'Out of stock · sample'}</span>
            </div>
            <h1 className="max-w-lg text-4xl font-semibold leading-[1.04] tracking-[-0.055em] sm:text-5xl xl:text-[56px]">{product.name}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="rounded-[3px] border border-line px-3 py-1.5 font-mono text-xs text-muted">{product.size}</span>
              <span className="text-xs text-muted">{product.category === 'tyres' ? 'Price per individual tyre' : product.category === 'wheels' ? 'Set of four · wheels only' : product.specs.Contents}</span>
            </div>
            <div className="mt-7 border-y border-line py-6">
              {product.oldPrice && <p className="mb-1.5 text-sm text-muted"><span className="sr-only">Sample previous price </span><s>Rs. {formatPrice(product.oldPrice)}</s></p>}
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1"><p className="text-3xl font-semibold tracking-[-0.045em]">Rs. {formatPrice(product.price)}</p><span className="text-xs text-muted">PKR / {product.unit}</span></div>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">Sample pricing. Shipping and fitting are not included.</p>
            </div>
            <p className="mt-6 text-sm leading-[1.85] text-muted">{product.description}</p>

            <div className="mt-7">
              <div className="mb-2.5 flex items-center justify-between gap-4">
                <label htmlFor="product-quantity" className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Quantity</label>
                {product.category === 'tyres' && product.inStock && <button type="button" onClick={() => setQuantity(4)} className="text-[11px] text-muted underline decoration-subtle underline-offset-4 hover:text-ink">Buying a full set? Select 4</button>}
              </div>
              <div className="flex gap-3">
                <div className="flex h-12 shrink-0 items-center rounded-[4px] border border-line">
                  <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1 || !product.inStock} onClick={() => changeQuantity(quantity - 1)} className="flex h-full w-9 items-center justify-center rounded-l-[4px] hover:bg-tint focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35"><Minus size={14} aria-hidden="true" /></button>
                  <input id="product-quantity" type="number" inputMode="numeric" min={1} max={20} step={1} value={quantity} disabled={!product.inStock} onChange={(event) => changeQuantity(event.target.valueAsNumber)} className="h-9 w-9 appearance-none bg-transparent text-center text-sm font-medium focus:outline-2 focus:outline-accent disabled:opacity-50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" style={{ MozAppearance: 'textfield' }} />
                  <button type="button" aria-label="Increase quantity" disabled={quantity >= 20 || !product.inStock} onClick={() => changeQuantity(quantity + 1)} className="flex h-full w-9 items-center justify-center rounded-r-[4px] hover:bg-tint focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35"><Plus size={14} aria-hidden="true" /></button>
                </div>
                <button type="button" disabled={!product.inStock || checkingStock} onClick={() => verifyStockAndRun(() => addItem(product, quantity))} className="btn btn-primary min-h-12 flex-1 gap-2 px-3 text-sm disabled:cursor-not-allowed disabled:opacity-40"><ShoppingBag size={16} aria-hidden="true" />{checkingStock ? 'Checking…' : product.inStock ? 'Add to cart' : 'Out of stock'}{product.inStock && !checkingStock && <ArrowUpRight size={16} aria-hidden="true" className="ml-auto hidden sm:block" />}</button>
              </div>
              {product.inStock && <button type="button" disabled={checkingStock} onClick={() => verifyStockAndRun(() => checkoutProduct(product, quantity))} className="btn btn-whatsapp mt-3 w-full"><WhatsAppIcon className="size-5" />{checkingStock ? 'Checking stock…' : 'Buy now on WhatsApp'}</button>}
              {stockError && <p role="alert" className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-accent">{stockError}</p>}
              {product.inStock && <p className="mt-2 text-[10px] leading-5 text-muted">Checkout just this product. No need to add it to your cart.</p>}
              <p aria-live="polite" className="mt-3 text-[11px] text-muted">{quantity} {product.unit}{quantity > 1 ? 's' : ''} · Subtotal <span className="font-medium text-ink">Rs. {formatPrice(total)}</span>{quantity === 20 && ' · Maximum 20 per addition'}</p>
              {!product.inStock && <Link href={collectionHref} className="mt-4 inline-flex items-center gap-2 text-xs font-medium underline underline-offset-4">Explore other {collectionName.toLowerCase()} <ArrowRight size={13} aria-hidden="true" /></Link>}
            </div>

            <div className="mt-6 space-y-4 border-t border-line pt-5">
              <div className="flex gap-3"><Truck size={17} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 shrink-0 text-muted" /><div><p className="text-xs font-medium">Plan your delivery</p><p className="mt-1 text-[11px] leading-relaxed text-muted">Delivery options and charges depend on your location. <Link href="/shipping" className="text-ink underline decoration-subtle underline-offset-2">Read shipping information</Link>.</p></div></div>
              <div className="flex gap-3"><Wrench size={17} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 shrink-0 text-muted" /><div><p className="text-xs font-medium">The right fit matters</p><p className="mt-1 text-[11px] leading-relaxed text-muted">Have a qualified fitter verify compatibility. Fitting and balancing are not included.</p></div></div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-8 border-t border-line pt-10 lg:mt-16 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <section aria-labelledby="specifications-heading">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">In the details</p>
            <h2 id="specifications-heading" className="mb-6 text-2xl font-semibold tracking-[-0.04em]">The specification.</h2>
            <dl className="border-t border-line">{Object.entries(product.specs).map(([label, value]) => <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-4 border-b border-line py-3.5 text-xs"><dt className="text-muted">{label}</dt><dd className="font-medium leading-relaxed text-ink">{value}</dd></div>)}</dl>
            <p className="mt-3 font-mono text-[9px] uppercase tracking-wider text-muted">Catalog reference: {product.id}</p>
          </section>

          <div>
            <section className="rounded-[5px] border border-line bg-tint p-5 sm:p-6" aria-labelledby="fitment-heading">
              <div className="mb-4 flex items-center gap-2"><Info size={16} aria-hidden="true" className="text-muted" /><h2 id="fitment-heading" className="text-sm font-semibold">Before you make it yours</h2></div>
              <ul className="space-y-3 text-xs leading-relaxed text-muted">
                {(product.category === 'tyres' ? ['Match width, aspect ratio, and rim diameter to your vehicle.', 'Check the required load and speed rating, not just the size.', 'Ask about the production date and arrange professional fitting.'] : product.category === 'wheels' ? ['Verify PCD, offset, centre bore, and brake clearance.', 'Confirm the right tyre size and compatible mounting hardware.', 'The listed price is for four wheels; tyres are not included.'] : ['Confirm thread pitch, seat profile, and required hardware length.', 'Never mix conical-seat and ball-seat fasteners.', 'Follow your vehicle’s specified torque and fitting procedure.']).map((tip) => <li key={tip} className="flex gap-2.5"><Check size={13} aria-hidden="true" className="mt-0.5 shrink-0" /><span>{tip}</span></li>)}
              </ul>
              <Link href="/shipping" className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-ink underline-offset-4 hover:underline">Shipping & ordering notes <ArrowRight size={13} aria-hidden="true" /></Link>
            </section>
            <details className="group mt-5 border-b border-line pb-4" open>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-sm py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">A note on this collection<ChevronDown size={15} aria-hidden="true" className="transition-transform group-open:rotate-180" /></summary>
              <p className="mt-2 pr-5 text-[11px] leading-relaxed text-muted">This is an illustrative storefront. Product renders, sample prices, previous prices, specifications, and availability are not a live stock feed or a confirmed offer. Please verify these details before purchasing. No verified customer reviews have been collected.</p>
            </details>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && <section className="border-t border-line bg-surface py-12 sm:py-16" aria-labelledby="related-products-heading">
        <div className="container-shell">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
            <div><p className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Keep exploring</p><h2 id="related-products-heading" className="text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Another way to roll.</h2><p className="mt-2 text-xs text-muted">More from the collection. Not necessarily a compatible replacement.</p></div>
            <Link href={collectionHref} className="inline-flex items-center gap-3 border-b border-line pb-1.5 text-xs font-medium hover:border-ink">All {collectionName.toLowerCase()} <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <div className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 lg:grid-cols-4">{relatedProducts.map((item) => <ProductCard key={item.id} product={item} />)}</div>
        </div>
      </section>}
    </main>
  );
}
