"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ChevronDown, CircleHelp } from "lucide-react";
import { products } from "@/lib/products";

const tyreSizes = products.filter((product) => product.category === "tyres").map((product) => ({ size: product.size, width: product.specs.Width.replace(" mm", ""), profile: product.specs["Aspect ratio"], rim: product.specs["Rim diameter"].replace(" inches", "") }));
export function TyreFinder() {
  const [mode, setMode] = useState<"size" | "brand">("size");
  const [width, setWidth] = useState("");
  const [profile, setProfile] = useState("");
  const [rim, setRim] = useState("");
  const [brand, setBrand] = useState("");
  const router = useRouter();
  const widths = [...new Set(tyreSizes.map((size) => size.width))].sort((a, b) => +a - +b);
  const profiles = [...new Set(tyreSizes.filter((size) => !width || size.width === width).map((size) => size.profile))].sort();
  const rims = [...new Set(tyreSizes.filter((size) => (!width || size.width === width) && (!profile || size.profile === profile)).map((size) => size.rim))].sort();
  const brands = [...new Set(products.filter((product) => product.category === "tyres").map((product) => product.brand))].sort();
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (mode === "brand" && brand) params.set("brand", brand);
    if (mode === "size") {
      const match = tyreSizes.find((size) => size.width === width && size.profile === profile && size.rim === rim);
      if (match) params.set("size", match.size);
    }
    router.push(`/shop/tyres${params.size ? `?${params}` : ""}`);
  }
  function select(label: string, value: string, options: string[], onChange: (value: string) => void, placeholder: string) {
    return <label className="relative block flex-1"><span id={`finder-${label.replaceAll(" ", "-")}`} className="mb-2 block text-xs text-muted">{label}</span><select aria-labelledby={`finder-${label.replaceAll(" ", "-")}`} value={value} required onChange={(event) => onChange(event.target.value)} className="h-12 w-full appearance-none rounded-[3px] border border-line bg-paper py-3 pr-8 pl-3 text-xs outline-offset-2"><option value="" disabled>{placeholder}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select><ChevronDown size={13} className="pointer-events-none absolute right-3 bottom-[17px] text-muted" /></label>;
  }
  return <div className="relative rounded-sm bg-white p-5 sm:p-6">
    <div className="flex-1">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex gap-5" role="group" aria-label="Tyre search method">{([['size', 'Shop by size'], ['brand', 'Shop by brand']] as const).map(([key, label]) => <button key={key} aria-pressed={mode === key} onClick={() => setMode(key)} className={`border-b pb-1 text-sm font-semibold ${mode === key ? "border-accent text-accent" : "border-transparent text-muted"}`}>{label}</button>)}</div><Link href="/guides/understanding-tyre-sizes" className="flex items-center gap-1.5 text-xs text-muted hover:text-accent"><CircleHelp size={12} /> Where do I find my size?</Link></div>
      <form onSubmit={submit} className="grid grid-cols-3 items-end gap-3 sm:flex">
        {mode === "size" ? <>{select("Width", width, widths, (value) => { setWidth(value); setProfile(""); setRim(""); }, "e.g. 185")}{select("Profile", profile, profiles, (value) => { setProfile(value); setRim(""); }, "e.g. 65")}{select("Rim", rim, rims, setRim, "e.g. 15")}</> : <div className="col-span-3 flex-1">{select("Your preferred brand", brand, brands, setBrand, "Select a tyre brand")}</div>}
        <button type="submit" className="btn btn-primary col-span-3 mt-1 shrink-0 sm:mt-0">Find my tyres <ArrowRight size={15} /></button>
      </form>
    </div>
  </div>;
}
