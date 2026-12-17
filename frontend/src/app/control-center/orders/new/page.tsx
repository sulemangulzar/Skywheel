"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { LoadingOverlay, LoadingRows } from "@/components/loading-shimmer";
import {
  adminProducts,
  adminRestoreSession,
  createAdminOrder,
  type AdminProduct,
} from "@/lib/api";

type OrderItem = { product_id: string; quantity: number };
type CustomerForm = {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  delivery_address: string;
};

const emptyForm: CustomerForm = {
  customer_name: "",
  customer_phone: "",
  customer_email: "",
  delivery_address: "",
};

export default function NewOrderPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [form, setForm] = useState<CustomerForm>(emptyForm);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    adminRestoreSession()
      .then(() => adminProducts({ page_size: 100, is_active: true }))
      .then((result) => setProducts(result.items))
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Unable to load products"))
      .finally(() => setLoading(false));
  }, []);

  const selectedItems = useMemo(
    () => items.map((item) => ({ ...item, product: products.find((product) => product.id === item.product_id) })),
    [items, products],
  );

  function addItem() {
    if (!selectedProduct) return;
    const nextQuantity = Math.max(1, Math.min(20, Number(quantity) || 1));
    setItems((current) => {
      const existing = current.find((item) => item.product_id === selectedProduct);
      if (existing) {
        return current.map((item) => item.product_id === selectedProduct
          ? { ...item, quantity: Math.min(20, item.quantity + nextQuantity) }
          : item);
      }
      return [...current, { product_id: selectedProduct, quantity: nextQuantity }];
    });
    setSelectedProduct("");
    setQuantity("1");
  }

  function updateQuantity(productId: string, next: string) {
    const value = Math.max(1, Math.min(20, Number(next) || 1));
    setItems((current) => current.map((item) => item.product_id === productId ? { ...item, quantity: value } : item));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!items.length) {
      setError("Add at least one product to the order.");
      return;
    }
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await createAdminOrder({
        ...form,
        customer_email: form.customer_email || null,
        items: items.map((item) => ({ product_id: item.product_id, qty: item.quantity })),
      });
      setForm(emptyForm);
      setItems([]);
      setMessage("Manual order created and stock reserved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create order");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-paper">
      <div className="container-shell py-8 sm:py-10">
        <header className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow uppercase tracking-[.2em] text-accent">Control center / Sales</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Add manual order</h1>
            <p className="mt-1.5 text-sm text-muted">Create an order received by phone, in-store, or another sales channel.</p>
          </div>
          <Link className="btn btn-outline w-full sm:w-auto" href="/control-center/orders"><ArrowLeft size={15} aria-hidden="true" />Back to orders</Link>
        </header>

        <div className="relative mt-6 grid gap-6 lg:grid-cols-[1fr_360px] sm:mt-8">
          {saving && <LoadingOverlay label="Creating order" />}
          <form onSubmit={submit} className="rounded-xl border border-line bg-white p-5 sm:p-6">
            <h2 className="text-xl font-bold">Customer details</h2>
            <div className="mt-5 space-y-4">
              <label className="block"><span className="field-label">Name</span><input className="field" required value={form.customer_name} onChange={(event) => setForm({ ...form, customer_name: event.target.value })} /></label>
              <div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="field-label">Phone</span><input className="field" required value={form.customer_phone} onChange={(event) => setForm({ ...form, customer_phone: event.target.value })} /></label><label className="block"><span className="field-label">Email</span><input className="field" type="email" value={form.customer_email} onChange={(event) => setForm({ ...form, customer_email: event.target.value })} /></label></div>
              <label className="block"><span className="field-label">Delivery address</span><textarea className="field min-h-28" required value={form.delivery_address} onChange={(event) => setForm({ ...form, delivery_address: event.target.value })} /></label>
            </div>
            <h2 className="mt-8 border-t border-line pt-6 text-xl font-bold">Products</h2>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end"><label className="block min-w-0 flex-1"><span className="field-label">Product</span>{loading ? <LoadingRows count={1} /> : <select className="field" value={selectedProduct} onChange={(event) => setSelectedProduct(event.target.value)}><option value="">Select a product</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name} · {product.code} · {product.quantity} in stock</option>)}</select>}</label><label className="block sm:w-24"><span className="field-label">Qty</span><input className="field" type="number" min="1" max="20" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label><button type="button" className="btn btn-outline" onClick={addItem} disabled={!selectedProduct || loading}><Plus size={15} />Add</button></div>
            <div className="mt-5 divide-y divide-line rounded border border-line px-4">{selectedItems.map(({ product_id, quantity: itemQuantity, product }) => product ? <div key={product_id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0"><p className="font-semibold">{product.name}</p><p className="text-xs text-muted">PKR {Number(product.sell_price).toLocaleString("en-PK")} · {product.quantity} currently in stock</p></div><div className="flex items-center gap-2"><input className="field min-h-0 w-20 py-2 text-center" type="number" min="1" max="20" value={itemQuantity} onChange={(event) => updateQuantity(product_id, event.target.value)} /><button type="button" className="flex size-9 items-center justify-center rounded border border-line text-accent hover:bg-paper" aria-label={`Remove ${product.name}`} onClick={() => setItems((current) => current.filter((item) => item.product_id !== product_id))}><Trash2 size={15} /></button></div></div> : null)}{!items.length && <p className="py-6 text-sm text-muted">No products added yet.</p>}</div>
            {(error || message) && <p role={error ? "alert" : "status"} className={`mt-5 rounded border p-3 text-sm ${error ? "border-red-200 bg-red-50 text-accent" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>{error ?? message}</p>}
            <button type="submit" className="btn btn-primary mt-6" disabled={saving || loading || !items.length}>{saving ? "Creating…" : "Create order"}</button>
          </form>
          <aside className="h-fit rounded-xl border border-line bg-white p-5 sm:p-6"><h2 className="font-bold">Before creating</h2><ul className="mt-4 space-y-3 text-sm leading-6 text-muted"><li>Stock is checked and reserved automatically.</li><li>The order starts as <strong className="text-ink">PENDING</strong>.</li><li>You can approve, ship, deliver, or cancel it from the order list.</li></ul></aside>
        </div>
      </div>
    </main>
  );
}
