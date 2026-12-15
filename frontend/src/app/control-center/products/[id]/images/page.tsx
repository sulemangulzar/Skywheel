"use client";

import { ChangeEvent, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { adminProduct, adminProductImages, adminRestoreSession, deleteAdminProductImage, reorderAdminProductImages, uploadAdminProductImage, type AdminProduct, type ApiProductImage } from "@/lib/api";

export default function ProductImagesPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const productId = params.id;
  const [product, setProduct] = useState<AdminProduct | null>(null);
  const [images, setImages] = useState<ApiProductImage[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [productData, imageData] = await Promise.all([adminProduct(productId), adminProductImages(productId)]);
    setProduct(productData); setImages(imageData);
  }, [productId]);
  useEffect(() => { adminRestoreSession().then(load).catch(() => router.replace("/control-center/login")); }, [load, router]);

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true); setError(null); setMessage(null);
    try { await uploadAdminProductImage(productId, file); await load(); setMessage("Image uploaded"); event.target.value = ""; }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to upload image"); }
    finally { setBusy(false); }
  }
  async function remove(imageId: string) {
    if (!confirm("Delete this product image?")) return;
    try { await deleteAdminProductImage(productId, imageId); await load(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to delete image"); }
  }
  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const reordered = [...images]; [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setImages(reordered);
    try { const saved = await reorderAdminProductImages(productId, reordered.map((image) => image.id)); setImages(saved); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to reorder images"); await load(); }
  }

  return <main className="min-h-screen bg-paper"><div className="container-shell py-10"><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow uppercase tracking-[.2em] text-accent">Control center / Products / Images</p><h1 className="mt-2 text-4xl font-bold">{product?.name ?? "Product images"}</h1><p className="mt-2 text-sm text-muted">Upload, remove and order the images shown on the public product page.</p></div><button className="btn btn-outline" onClick={() => router.push("/control-center/products")}>Back to products</button></header>
    <section className="mt-8 rounded-xl border border-line bg-white p-6"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl font-bold">Images</h2><p className="mt-1 text-sm text-muted">The first image is displayed first.</p></div><label className="btn btn-primary"><input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={busy} />{busy ? "Uploading…" : "Upload image"}</label></div>{(error || message) && <p className={`mt-4 text-sm ${error ? "text-accent" : "text-muted"}`}>{error ?? message}</p>}<div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{images.map((image, index) => <article className="overflow-hidden rounded-lg border border-line bg-paper" key={image.id}><div className="aspect-square bg-surface"><img className="h-full w-full object-cover" src={image.image_url} alt={`${product?.name ?? "Product"} image ${index + 1}`} /></div><div className="flex items-center justify-between gap-2 p-3"><span className="text-xs font-semibold text-muted">Image {index + 1}</span><div className="flex gap-1"><button className="btn btn-outline min-h-0 px-2 py-1 text-xs" disabled={index === 0} onClick={() => move(index, -1)} aria-label="Move image up">↑</button><button className="btn btn-outline min-h-0 px-2 py-1 text-xs" disabled={index === images.length - 1} onClick={() => move(index, 1)} aria-label="Move image down">↓</button><button className="btn btn-outline min-h-0 px-2 py-1 text-xs text-accent" onClick={() => remove(image.id)}>Delete</button></div></div></article>)}</div>{images.length === 0 && <p className="py-12 text-center text-sm text-muted">No images uploaded yet.</p>}</section>
  </div></main>;
}
