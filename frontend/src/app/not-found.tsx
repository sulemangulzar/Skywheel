import Link from "next/link";
import { ArrowRight, CornerUpLeft } from "lucide-react";
export default function NotFound() {
  return <main className="container-shell flex min-h-[65vh] flex-col items-center justify-center py-20 text-center"><p className="eyebrow text-accent">404 / A wrong turn</p><h1 className="mt-5 text-5xl font-bold tracking-[-.055em] sm:text-6xl">Let’s get you back<br />on the road.</h1><p className="mt-6 max-w-md text-sm leading-7 text-muted">We couldn’t find that page. The collection is still here, and your next setup might be waiting.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/" className="btn btn-outline"><CornerUpLeft size={15} /> Back home</Link><Link href="/shop" className="btn btn-dark">Explore the collection <ArrowRight size={15} /></Link></div></main>;
}
