import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Product } from '@/lib/products';
import { ProductVisual } from '@/components/product-visual';
import { formatPrice } from '@/lib/utils';

export function ProductCard({ product, compact = false }: { product: Product & { sell_price?: number | string; id?: string; in_stock?: boolean }; compact?: boolean }) {
  const href = `/product/${product.slug ?? product.id}`;
  const price = Number(product.price ?? product.sell_price ?? 0);
  const inStock = product.inStock ?? product.in_stock ?? true;

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-[6px] border border-line bg-white transition-colors hover:border-subtle">
      <Link href={href} className={`relative block shrink-0 overflow-hidden bg-white outline-offset-[-4px] focus-visible:outline-2 focus-visible:outline-accent ${compact ? 'aspect-[4/3]' : 'aspect-[1.12]'}`} aria-label={`View ${product.brand ? `${product.brand} ` : ''}${product.name}`}>
        <div className={`absolute z-10 flex items-start justify-between gap-2 ${compact ? 'inset-x-2.5 top-2.5' : 'inset-x-4 top-4'}`}>
          {!compact && product.badge ? <span className="rounded-[3px] border border-line bg-paper/95 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">{product.badge}</span> : <span />}
          {!inStock && <span className="rounded-[3px] bg-ink px-2 py-1 font-mono text-[9px] uppercase tracking-wide text-white">Sold out</span>}
        </div>
        <div className={`h-full w-full ${compact ? 'p-2 sm:p-3' : 'p-3 pt-7 sm:p-5 sm:pt-8'}`}>
          <ProductVisual product={product} />
        </div>
        {!compact && <span className="absolute bottom-3 left-4 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">{product.category === 'wheels' ? 'Set of 4 wheels' : product.category?.toLowerCase().includes('tyre') ? 'Single tyre' : product.category ?? 'Collection'}</span>}
      </Link>
      <div className={`flex flex-1 flex-col ${compact ? 'p-2.5 sm:p-3' : 'p-3 sm:p-5'}`}>
        {product.brand && <p className={`text-muted ${compact ? 'mb-1 text-[11px]' : 'mb-1.5 text-xs'}`}>{product.brand}</p>}
        <h3 className={`font-semibold leading-snug tracking-[-0.03em] text-ink ${compact ? 'text-[13px] sm:text-sm' : 'text-base sm:text-lg'}`}><Link href={href} className="rounded-sm outline-offset-4 hover:text-accent focus-visible:outline-2 focus-visible:outline-accent">{product.name}</Link></h3>
        {product.size && <span className={`inline-block self-start text-muted ${compact ? 'mt-2 mb-3 text-[11px]' : 'mt-3 mb-5 text-xs'}`}>{product.size}</span>}
        <div className={`mt-auto flex items-end justify-between gap-1.5 border-t border-line ${compact ? 'pt-2.5' : 'pt-4'}`}>
          <div className="min-w-0">
            {product.oldPrice && <p className={`mb-0.5 text-muted ${compact ? 'text-[10px]' : 'text-[11px]'}`}><span className="sr-only">Sample previous price </span><s>Rs. {formatPrice(product.oldPrice)}</s></p>}
            <p className={`font-semibold tracking-[-0.03em] text-accent ${compact ? 'text-xs sm:text-[13px]' : 'text-[13px] sm:text-base'}`}><span className="whitespace-nowrap">Rs. {formatPrice(price)}</span>{product.unit && <> <span className={`font-normal tracking-normal text-muted ${compact ? 'block text-[9px]' : 'text-[10px]'}`}>/ {product.unit}</span></>}</p>
          </div>
          <Link href={href} aria-label={`View ${product.name}`} className="flex size-8 shrink-0 items-center justify-center rounded-[4px] border border-line text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
