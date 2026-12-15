import Link from "next/link";
import { ArrowRight, ArrowUpRight, BatteryCharging, MapPin, Phone, Wrench } from "lucide-react";
import { TyreFinder } from "@/components/tyre-finder";
import { ProductCard } from "@/components/product-card";
import { ProductVisual } from "@/components/product-visual";
import { products as fallbackProducts } from "@/lib/products";
import { getPublicProducts } from "@/lib/server-catalog";
import { guides } from "@/lib/guides";
import { business, serviceGroups } from "@/lib/business";

export default async function HomePage() {
  const products = await getPublicProducts({ page_size: 100 });
  const collections = [
    { title: "Tyres", description: "Find your size, compare your options.", href: "/shop/tyres", product: products.find((item) => item.category === "tyres") },
    { title: "Alloy wheels", description: "Sizes and finishes for your car.", href: "/shop", product: products.find((item) => item.category === "wheels") },
    { title: "Accessories", description: "Wheel nuts, bolts and fitting hardware.", href: "/shop/accessories", product: products.find((item) => item.category === "accessories") },
  ].filter((item): item is typeof item & { product: NonNullable<typeof item.product> } => Boolean(item.product));
  const brands = [...new Set(products.filter((product) => product.category === "tyres").map((product) => product.brand))].sort();
  const featuredProducts = products.slice(0, 4);
  const visualProducts = products.length ? products : fallbackProducts;
  return <main>
    <section className="relative isolate overflow-hidden bg-night text-white">
      <img src="/hero-porsche.jpg" alt="A black performance car on the open road" width={2000} height={1334} fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-[62%_center] md:left-[15%] md:w-[85%]" />
      <div className="home-hero-shade absolute inset-0 -z-10" />
      <div className="container-shell flex min-h-[560px] items-center pt-12 pb-28 md:min-h-[650px] md:pt-16">
        <div className="max-w-[590px]">
          <p className="mb-6 text-sm font-medium text-on-dark">SkyWheel Gujrat</p>
          <h1 className="text-[clamp(3rem,5.7vw,5.1rem)] font-bold leading-[1.04] tracking-[-.055em]">Good care.<br />Great journeys.</h1>
          <p className="mt-6 max-w-[350px] text-sm leading-7 text-on-dark">Car wash, oil changes, tyres and mechanic services. Find us in OPF Colony, Gujrat.</p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link href="/shop" className="btn btn-primary">Shop tyres & wheels <ArrowUpRight size={17} /></Link>
            <Link href="/services" className="inline-flex items-center gap-2 text-sm font-medium">Our services <ArrowRight size={16} /></Link>
          </div>
          <a href={business.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-9 inline-flex items-center gap-2 text-xs text-on-dark hover:text-white"><MapPin size={15} />{business.address}<ArrowUpRight size={14} /></a>
        </div>
      </div>
    </section>

    <div className="container-shell relative z-10 -mt-12"><div className="rounded-md border border-line bg-white shadow-lg shadow-ink/5"><TyreFinder /></div></div>

    <section className="container-shell py-10 sm:py-12" aria-label="Shop by brand">
      <div className="flex flex-col gap-6 border-b border-line pb-10 lg:flex-row lg:items-center lg:gap-10">
        <p className="shrink-0 text-sm text-muted">Browse tyre brands</p>
        <div className="flex flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-5">{brands.map((brand) => <Link key={brand} href={`/shop/tyres?brand=${encodeURIComponent(brand)}`} className="text-base font-semibold tracking-tight text-muted transition-colors hover:text-ink sm:text-lg">{brand}</Link>)}</div>
      </div>
    </section>

    <section id="collections" className="container-shell pb-16 sm:pb-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h2 className="section-title">Tyres, wheels & accessories</h2><Link href="/shop" className="inline-flex items-center gap-2 text-sm hover:text-accent">Browse the shop <ArrowUpRight size={17} /></Link></div>
      <div className="grid gap-4 md:grid-cols-3">{collections.map((collection, index) => <Link key={collection.href} href={collection.href} className={`group flex min-h-[340px] flex-col overflow-hidden rounded-md border border-line ${index === 1 ? "bg-tint" : "bg-paper"}`}>
        <div className="h-[250px] p-5"><ProductVisual product={collection.product} /></div>
        <div className="mt-auto flex items-end justify-between gap-3 p-6 pt-0"><div><h3 className="text-2xl font-semibold tracking-tight group-hover:text-accent">{collection.title}</h3><p className="mt-2 text-xs leading-5 text-muted">{collection.description}</p></div><ArrowUpRight size={22} className="shrink-0 text-accent" /></div>
      </Link>)}</div>
    </section>

    <section className="border-y border-line bg-paper py-14 sm:py-18" aria-labelledby="products-title">
      <div className="container-shell"><div className="mx-auto max-w-[1036px]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h2 id="products-title" className="section-title">Products</h2><Link href="/shop" className="inline-flex items-center gap-2 text-sm hover:text-accent">View all products <ArrowUpRight size={17} /></Link></div>
        <div className="grid grid-cols-2 justify-center gap-3 sm:grid-cols-[repeat(2,minmax(0,250px))] lg:grid-cols-4">{featuredProducts.map((product) => <ProductCard key={product.id} product={product} compact />)}</div>
        <p className="mt-5 text-xs leading-5 text-muted">Illustrative catalogue and PKR pricing. Confirm availability, price and fitment before ordering.</p>
      </div></div>
    </section>

    <section className="container-shell py-16 sm:py-24">
      <div className="grid items-center gap-10 md:grid-cols-2 lg:gap-16">
        <div className="aspect-[1.12] overflow-hidden rounded-md bg-night"><img src="/driving.jpg" alt="The view from behind the wheel on a sunlit road" width={1000} height={667} loading="lazy" className="h-full w-full object-cover" /></div>
        <div>
          <h2 className="section-title">Here for your car.<br />Here in Gujrat.</h2>
          <p className="mt-6 text-sm leading-7 text-muted">From the next oil change to a fresh set of tyres, find SkyWheel Gujrat in OPF Colony.</p>
          <div className="mt-7 space-y-6">{serviceGroups.map((group, index) => { const Icon = index === 0 ? Wrench : BatteryCharging; return <div key={group.id} className="border-t border-line pt-5"><h3 className="flex items-center gap-3 text-base font-semibold"><Icon size={21} strokeWidth={1.5} className="text-accent" />{index === 0 ? "Car care" : "Batteries & backup power"}</h3><ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">{group.services.map((service) => <li key={service}><Link href={`/services#${group.id}`} className="text-xs leading-6 text-muted hover:text-accent">{service}</Link></li>)}</ul></div>; })}</div>
          <Link href="/about" className="mt-7 inline-flex items-center gap-3 border-b border-line pb-2 text-sm font-medium hover:text-accent">About SkyWheel <ArrowUpRight size={17} /></Link>
        </div>
      </div>
    </section>

    <section className="container-shell pb-16 sm:pb-20">
      <div className="grid overflow-hidden rounded-md bg-tint md:grid-cols-2">
        <div className="p-7 sm:p-10"><h2 className="section-title">Not sure of your tyre size?</h2><p className="mt-5 max-w-[350px] text-sm leading-7 text-muted">Look for a marking like this on your tyre’s sidewall. Our guide explains the width, profile and rim diameter.</p><Link href="/guides/understanding-tyre-sizes" className="btn btn-dark mt-7">Read the size guide <ArrowUpRight size={17} /></Link></div>
        <div className="flex flex-col justify-center border-t border-line p-7 sm:p-10 md:border-t-0 md:border-l"><p className="text-center text-[clamp(2.5rem,5vw,4.5rem)] font-semibold tracking-tight">205 / 55 R16</p><div className="mt-6 grid grid-cols-3 gap-3 text-center text-xs text-muted">{[["205 mm", "Width"], ["55%", "Profile"], ["16 inch", "Rim diameter"]].map(([value, label]) => <div key={label} className="border-t border-subtle pt-3"><p className="font-semibold text-ink">{value}</p><p className="mt-2">{label}</p></div>)}</div><p className="mt-6 text-center text-xs leading-5 text-muted">Example only. Check your vehicle’s approved fitment.</p></div>
      </div>
    </section>

    <section className="container-shell pb-16 sm:pb-20">
      <div className="mb-8 flex items-end justify-between gap-4"><h2 className="section-title">Guides</h2><Link href="/guides" className="inline-flex items-center gap-2 text-sm hover:text-accent">All guides <ArrowUpRight size={17} /></Link></div>
      <div className="grid gap-8 md:grid-cols-3">{guides.map((guide, index) => <article key={guide.slug}>
        <Link href={`/guides/${guide.slug}`} tabIndex={-1} aria-hidden="true" className="mb-5 block aspect-[1.6] overflow-hidden rounded-md bg-paper">{index === 2 ? <img src="/hero-porsche.jpg" alt="" width={600} height={400} loading="lazy" className="h-full w-full object-cover" /> : <div className="h-full p-4"><ProductVisual product={index === 0 ? visualProducts[0] : visualProducts[9] ?? visualProducts[0]} /></div>}</Link>
        <p className="mb-3 text-xs text-muted">{guide.category} / {guide.readTime}</p><h3 className="text-xl font-semibold leading-snug tracking-tight"><Link href={`/guides/${guide.slug}`} className="hover:text-accent">{guide.title}</Link></h3><p className="mt-3 text-sm leading-6 text-muted">{guide.excerpt}</p>
      </article>)}</div>
    </section>

    <section className="border-t border-line"><div className="container-shell flex flex-col justify-between gap-6 py-10 sm:flex-row sm:items-center"><div><h2 className="text-2xl font-semibold tracking-tight">Visit SkyWheel Gujrat</h2><p className="mt-2 text-sm text-muted">{business.address}. Call us before you visit to discuss what you need.</p></div><div className="flex flex-wrap gap-3"><a href={business.phoneHref} className="btn btn-outline"><Phone size={16} />{business.phone}</a><a href={business.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-dark">Get directions <ArrowUpRight size={16} /></a></div></div></section>
  </main>;
}
