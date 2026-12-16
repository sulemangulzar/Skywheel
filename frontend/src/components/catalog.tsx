'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { categories, type Category, type Product } from '@/lib/products';
import { ProductCard } from '@/components/product-card';
import { LoadingOverlay } from '@/components/loading-shimmer';
import { fetchAllPublicProducts, fetchPublicBrands, fetchPublicCategories, type ApiBrand, type ApiCategory } from '@/lib/api';

const PAGE_SIZE = 12;
const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-low', label: 'Price: low to high' },
  { value: 'price-high', label: 'Price: high to low' },
];

export function Catalog({ category, initialProducts = [] }: { category?: Category; initialProducts?: Product[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const drawer = useRef<HTMLDialogElement>(null);
  const collection = categories.find((item) => item.slug === category);
  const title = collection?.name ?? 'The collection';
  const query = searchParams.get('q') ?? '';
  const brand = searchParams.get('brand') ?? '';
  const size = searchParams.get('size') ?? '';
  const requestedSort = searchParams.get('sort') ?? 'featured';
  const sort = sortOptions.some((item) => item.value === requestedSort) ? requestedSort : 'featured';
  const initialLoad = useRef(true);
  const [baseProducts, setBaseProducts] = useState<Product[]>(initialProducts);
  const [publicBrands, setPublicBrands] = useState<ApiBrand[]>([]);
  const [publicCategories, setPublicCategories] = useState<ApiCategory[]>([]);
  const [loadError, setLoadError] = useState('');
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    if (initialLoad.current) {
      initialLoad.current = false;
      return;
    }
    let active = true;
    setIsFetching(true);
    Promise.all([
      fetchAllPublicProducts({ category, search: query || undefined, brand: brand || undefined }),
      fetchPublicBrands(),
      fetchPublicCategories(),
    ])
      .then(([items, brandsData, categoriesData]) => {
        if (!active) return;
        setLoadError('');
        setPublicBrands(brandsData);
        setPublicCategories(categoriesData);
        setBaseProducts(items.map((item) => {
          const rawCat = item.category.toLowerCase();
          const mappedCategory = (
            rawCat.includes('oil')
              ? 'oils'
              : rawCat.includes('wheel')
                ? 'wheels'
                : rawCat.includes('accessor')
                  ? 'accessories'
                  : 'tyres'
          ) as Category;
          const tyre = item.tyre_specification;
          const size = tyre?.width && tyre.profile && tyre.rim_size
            ? `${tyre.width}/${tyre.profile} R${tyre.rim_size}`
            : '';
          return {
            id: item.id,
            slug: item.id,
            name: item.name,
            brand: item.brand ?? '',
            category: mappedCategory,
            price: Number(item.sell_price),
            size,
            description: item.description ?? '',
            inStock: item.in_stock,
            images: item.images.map((image) => image.image_url),
            specs: {},
            rating: 0,
            reviews: 0,
            unit: mappedCategory === 'wheels' ? 'set' : 'tyre',
          };
        }));
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Products could not be loaded.');
      })
      .finally(() => {
        if (active) setIsFetching(false);
      });
    return () => { active = false; };
  }, [category, query, brand]);
  const brands = publicBrands.length > 0 ? publicBrands.map((item) => item.name).sort() : [...new Set(baseProducts.map((product) => product.brand))].sort();
  const sizes = [...new Set(baseProducts.map((product) => product.size))].sort();
  const queryWords = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const matchingProducts = baseProducts.filter((product) => {
    const haystack = `${product.name} ${product.brand} ${product.size} ${product.category}`.toLocaleLowerCase();
    return (!brand || product.brand === brand) && (!size || product.size === size) && queryWords.every((word) => haystack.includes(word));
  });
  if (sort === 'price-low') matchingProducts.sort((a, b) => a.price - b.price);
  if (sort === 'price-high') matchingProducts.sort((a, b) => b.price - a.price);
  const totalPages = Math.max(1, Math.ceil(matchingProducts.length / PAGE_SIZE));
  const requestedPage = Number(searchParams.get('page') ?? 1);
  const page = Math.min(totalPages, Math.max(1, Number.isSafeInteger(requestedPage) ? requestedPage : 1));
  const shownProducts = matchingProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const activeFilters = [query && { key: 'q', label: `Search: ${query}` }, brand && { key: 'brand', label: brand }, size && { key: 'size', label: size }].filter((item): item is { key: string; label: string } => Boolean(item));

  function update(values: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    if (!('page' in values)) params.delete('page');
    for (const [key, value] of Object.entries(values)) {
      if (!value || (key === 'sort' && value === 'featured')) params.delete(key);
      else params.set(key, value);
    }
    const next = params.toString();
    startTransition(() => router.replace(`${pathname}${next ? `?${next}` : ''}`, { scroll: false }));
  }

  function clearFilters() {
    update({ q: null, brand: null, size: null, page: null });
  }

  function filters(prefix: string) {
    return (
      <div>
        <div className="flex items-center justify-between border-b border-line pb-5">
          <h2 className="text-sm font-semibold tracking-tight">Refine your search</h2>
          {activeFilters.length > 0 && <button type="button" onClick={clearFilters} className="text-xs text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">Clear all</button>}
        </div>
        <fieldset className="border-b border-line py-6">
          <legend className="sr-only">Collection</legend>
          <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted" aria-hidden="true">Collection</p>
          <nav aria-label={`${prefix} collections`} className="space-y-1">
            {[{ slug: '', name: 'All products' }, ...categories].map((item) => (
              <Link key={item.slug} href={item.slug ? `/shop/${item.slug}` : '/shop'} onClick={() => drawer.current?.close()} aria-current={(category ?? '') === item.slug ? 'page' : undefined} className={`flex items-center justify-between rounded-[4px] px-2.5 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent ${(category ?? '') === item.slug ? 'bg-tint font-medium text-ink' : 'text-muted hover:bg-surface'}`}>
                {item.name}<span className="font-mono text-[10px] text-muted">{String(baseProducts.filter((product) => !item.slug || product.category === item.slug).length).padStart(2, '0')}</span>
              </Link>
            ))}
          </nav>
        </fieldset>
        <fieldset className="border-b border-line py-6">
          <legend className="sr-only">Brand</legend>
          <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted" aria-hidden="true">Brand</p>
          <div className="space-y-3">
            {brands.map((item) => (
              <label key={item} className="flex cursor-pointer items-center gap-3 text-sm text-ink">
                <input type="checkbox" checked={brand === item} onChange={() => update({ brand: brand === item ? null : item })} className="size-4 rounded-sm border-line accent-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" />
                <span className="flex-1">{item}</span><span className="font-mono text-[10px] text-muted">{baseProducts.filter((product) => product.brand === item).length}</span>
              </label>
            ))}
          </div>
          {brand && !brands.includes(brand) && <button type="button" onClick={() => update({ brand: null })} className="mt-3 text-xs text-accent">Remove unknown brand: {brand}</button>}
        </fieldset>
        <div className="border-b border-line py-6">
          <label htmlFor={`${prefix}-size`} className="mb-4 block font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Size / specification</label>
          <div className="relative">
            <select id={`${prefix}-size`} value={size} onChange={(event) => update({ size: event.target.value })} className="w-full appearance-none rounded-[4px] border border-line bg-transparent py-3 pr-8 pl-3 text-sm focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink">
              <option value="">All sizes</option>
              {size && !sizes.includes(size) && <option value={size}>{size}</option>}
              {sizes.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <ChevronDown size={14} aria-hidden="true" className="pointer-events-none absolute top-3.5 right-3" />
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">Check your existing sidewall or vehicle handbook. Wheel fitment needs more than diameter alone.</p>
        </div>
        <div className="mt-6 rounded-[4px] bg-tint p-4">
          <p className="text-sm font-medium">A little fitment guidance?</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">Read our sizing and ordering notes before choosing your setup.</p>
          <Link href="/shipping" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold underline-offset-4 hover:underline">Shipping & ordering <ArrowRight size={13} aria-hidden="true" /></Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background text-ink">
      <section className="relative overflow-hidden bg-ink text-on-dark">
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-[8%] hidden w-60 -skew-x-[28deg] border-x border-white/[0.06] sm:block"><div className="ml-14 h-full border-l border-white/[0.06]" /></div>
        <div className="container-shell relative py-7 sm:py-10">
          <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-[11px] text-on-dark">
            <Link href="/" className="hover:text-white">Home</Link><ChevronRight size={11} aria-hidden="true" />
            {category ? <><Link href="/shop" className="hover:text-white">Shop</Link><ChevronRight size={11} aria-hidden="true" /><span aria-current="page" className="text-white">{title}</span></> : <span aria-current="page" className="text-white">Shop</span>}
          </nav>
          <div className="flex items-end justify-between gap-6">
            <div className="max-w-xl">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-on-dark"><span className="mr-2 inline-block size-1.5 bg-accent" />The right setup starts here</p>
              <h1 className="text-4xl font-semibold tracking-[-0.055em] sm:text-6xl">{title}<span className="text-accent">.</span></h1>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-on-dark">{collection?.description ?? 'Tyres, wheels, and the details in between. Find a setup that feels as good as it looks.'}</p><p className="mt-3 text-[10px] uppercase tracking-[.16em] text-on-dark">{publicCategories.length || categories.length} catalogue categories</p>
            </div>
            <div className="hidden text-right sm:block"><span className="text-5xl font-light tracking-[-0.05em] text-on-dark">{String(baseProducts.length).padStart(2, '0')}</span><p className="mt-2 font-mono text-[9px] uppercase tracking-[0.18em] text-on-dark">Considered choices</p></div>
          </div>
        </div>
      </section>

      <div className="container-shell py-7 sm:py-10">
        <div className="mb-7 flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-center sm:justify-between">
          <form key={query} role="search" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); update({ q: String(data.get('q') ?? '').trim() }); }} className="flex w-full items-center rounded-[4px] border border-line bg-white focus-within:border-muted sm:max-w-md">
            <Search size={17} aria-hidden="true" className="ml-3.5 shrink-0 text-muted" />
            <label htmlFor="catalog-search" className="sr-only">Search products by name, brand, or size</label>
            <input id="catalog-search" name="q" type="search" defaultValue={query} placeholder="Search by name, brand, or size" className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-muted" />
            <button type="submit" aria-label="Search products" className="mr-1.5 flex size-9 shrink-0 items-center justify-center rounded-[3px] text-ink hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent"><ArrowRight size={17} aria-hidden="true" /></button>
          </form>
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">Illustrative catalog · Prices in PKR</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-7">
          <aside className="hidden lg:block" aria-label="Product filters">{filters('desktop')}</aside>
          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <button type="button" onClick={() => drawer.current?.showModal()} className="inline-flex items-center gap-2 rounded-[4px] border border-line px-3 py-2.5 text-xs font-medium hover:bg-white focus-visible:outline-2 focus-visible:outline-accent lg:hidden"><SlidersHorizontal size={14} aria-hidden="true" />Filters{activeFilters.length > 0 && ` (${activeFilters.length})`}</button>
                <p role="status" className="text-xs text-muted">{isPending ? 'Updating…' : <><span className="font-semibold text-ink">{matchingProducts.length}</span> {matchingProducts.length === 1 ? 'product' : 'products'}{matchingProducts.length > PAGE_SIZE && ` · ${((page - 1) * PAGE_SIZE) + 1}–${Math.min(page * PAGE_SIZE, matchingProducts.length)} shown`}</>}</p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="catalog-sort" className="hidden text-xs text-muted sm:block">Sort by</label>
                <select id="catalog-sort" aria-label="Sort products" value={sort} onChange={(event) => update({ sort: event.target.value })} className="max-w-44 rounded-[4px] border border-line bg-transparent px-2 py-2.5 text-xs font-medium focus:outline-2 focus:outline-ink">
                  {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </div>
            </div>

            {activeFilters.length > 0 && <div className="mb-6 flex flex-wrap gap-2" aria-label="Active filters">{activeFilters.map((filter) => <button key={filter.key} type="button" onClick={() => update({ [filter.key]: null })} aria-label={`Remove filter ${filter.label}`} className="inline-flex max-w-full items-center gap-2 rounded-[3px] border border-line bg-tint px-2.5 py-1.5 text-xs hover:border-muted focus-visible:outline-2 focus-visible:outline-accent"><span className="truncate">{filter.label}</span><X size={12} className="shrink-0" aria-hidden="true" /></button>)}</div>}

            <div aria-busy={isPending || isFetching} className={`relative transition-opacity ${isPending || isFetching ? 'opacity-60' : ''}`}>
              {(isPending || isFetching) && <LoadingOverlay label="Updating products" />}
              {loadError ? (
                  <p role="alert" className="rounded-[6px] border border-line bg-surface px-6 py-10 text-sm text-muted">{loadError}</p>
                ) : shownProducts.length ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{shownProducts.map((product) => <ProductCard key={product.id} product={product} compact />)}</div>
              ) : (
                <div className="flex min-h-96 flex-col items-center justify-center rounded-[6px] border border-line bg-surface px-6 py-16 text-center">
                  <Search size={28} strokeWidth={1.25} aria-hidden="true" className="mb-5 text-muted" />
                  <h2 className="text-2xl font-semibold tracking-[-0.04em]">No match. More possibilities.</h2>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">Try a different size, a shorter search, or clear your filters to see the whole collection.</p>
                  <button type="button" onClick={clearFilters} className="btn btn-dark mt-6">Clear all filters <ArrowRight size={16} aria-hidden="true" /></button>
                </div>
              )}
            </div>

            {totalPages > 1 && (
              <nav aria-label="Product pagination" className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
                <button type="button" disabled={page === 1} onClick={() => update({ page: String(page - 1) })} className="inline-flex items-center gap-1 rounded-[4px] border border-line px-3 py-2.5 text-xs hover:bg-white focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35"><ChevronLeft size={14} aria-hidden="true" />Previous</button>
                <div className="flex gap-1">{Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => <button key={number} type="button" aria-label={`Page ${number}`} aria-current={number === page ? 'page' : undefined} onClick={() => update({ page: String(number) })} className={`size-9 rounded-[4px] text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${number === page ? 'bg-ink text-white' : 'hover:bg-tint'}`}>{number}</button>)}</div>
                <button type="button" disabled={page === totalPages} onClick={() => update({ page: String(page + 1) })} className="inline-flex items-center gap-1 rounded-[4px] border border-line px-3 py-2.5 text-xs hover:bg-white focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35">Next<ChevronRight size={14} aria-hidden="true" /></button>
              </nav>
            )}
            <p className="mt-8 border-t border-line pt-5 text-[11px] leading-relaxed text-muted">Product illustrations, pricing, and availability are for demonstration. Confirm exact specifications, current pricing, and stock before purchasing. No customer ratings are implied.</p>
          </div>
        </div>
      </div>

      <dialog ref={drawer} aria-labelledby="mobile-filter-title" className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(90vw,360px)] max-w-none border-l border-line bg-paper p-0 text-ink shadow-xl backdrop:bg-black/45" onClick={(event) => { if (event.target === event.currentTarget) { const bounds = event.currentTarget.getBoundingClientRect(); if (event.clientX < bounds.left) drawer.current?.close(); } }}>
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-6 py-5"><h2 id="mobile-filter-title" className="text-xl font-semibold tracking-tight">Find your setup</h2><button type="button" onClick={() => drawer.current?.close()} aria-label="Close filters" className="rounded-[4px] p-2 hover:bg-tint focus-visible:outline-2 focus-visible:outline-accent"><X size={20} aria-hidden="true" /></button></div>
          <div className="flex-1 overflow-y-auto p-6">{filters('mobile')}</div>
          <div className="border-t border-line p-5"><button type="button" onClick={() => drawer.current?.close()} className="btn btn-dark w-full">Show {matchingProducts.length} products <ArrowRight size={16} aria-hidden="true" /></button></div>
        </div>
      </dialog>
    </main>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="container-shell min-h-[65vh] py-16" role="status" aria-label="Loading products">
      <div className="shimmer h-4 w-44 rounded" />
      <div aria-hidden="true" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
          <div key={item} className="overflow-hidden rounded-[6px] border border-line bg-white p-3">
            <div className="shimmer h-44 w-full rounded" />
            <div className="shimmer mt-3 h-3 w-1/3 rounded" />
            <div className="shimmer mt-2 h-4 w-3/4 rounded" />
            <div className="shimmer mt-3 h-4 w-1/2 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
