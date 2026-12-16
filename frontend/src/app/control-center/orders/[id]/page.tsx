"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LoadingOverlay } from "@/components/loading-shimmer";
import { adminOrder, adminRestoreSession, deleteAdminOrder, transitionAdminOrder, updateAdminOrder, type AdminOrder } from "@/lib/api";

type OrderForm = { customer_name: string; customer_phone: string; customer_email: string; delivery_address: string };

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [form, setForm] = useState<OrderForm>({ customer_name: "", customer_phone: "", customer_email: "", delivery_address: "" });
  const [itemQuantities, setItemQuantities] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminRestoreSession()
      .then(() => adminOrder(id))
      .then((loaded) => {
        setOrder(loaded);
        setForm({
          customer_name: loaded.customer_name,
          customer_phone: loaded.customer_phone,
          customer_email: loaded.customer_email ?? "",
          delivery_address: loaded.delivery_address,
        });
        setItemQuantities(
          Object.fromEntries(loaded.items.map((item) => [item.id, item.quantity])),
        );
      })
      .catch(() => router.replace("/control-center/login"));
  }, [id, router]);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!order) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const itemsPayload = order.items.map((item) => ({
        id: item.id,
        quantity: itemQuantities[item.id] ?? item.quantity,
      }));
      const updated = await updateAdminOrder(id, {
        ...form,
        customer_email: form.customer_email || null,
        items: itemsPayload,
      });
      setOrder(updated);
      setItemQuantities(
        Object.fromEntries(updated.items.map((item) => [item.id, item.quantity])),
      );
      setMessage("Order details and quantities saved");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save order");
    } finally {
      setSaving(false);
    }
  }
  async function remove() { if (!confirm("Delete this order? Pending or approved stock will be restored.")) return; try { await deleteAdminOrder(id); router.replace("/control-center/orders"); } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to delete order"); } }
  async function move(status: string) { if (!order || status === order.status) return; setError(null); setSaving(true); try { setOrder(await transitionAdminOrder(order.id, status)); } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to update order status"); } finally { setSaving(false); } }
  if (!order) {
    return (
      <main className="min-h-screen bg-paper">
        <div className="container-shell py-10 space-y-4">
          <div className="shimmer h-8 w-48 rounded" />
          <div className="shimmer h-40 w-full rounded-xl" />
          <div className="shimmer h-40 w-full rounded-xl" />
        </div>
      </main>
    );
  }

  return <main className="container-shell py-10"><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow uppercase tracking-[.2em] text-accent">Control center / Orders</p><h1 className="mt-2 text-4xl font-bold">{order.order_number}</h1><p className="mt-2 text-sm text-muted">Created {new Date(order.created_at).toLocaleString()}</p></div><Link className="btn btn-outline" href="/control-center/orders">Back to orders</Link></header>{(error || message) && <p className={`mt-5 text-sm ${error ? "text-accent" : "text-muted"}`}>{error ?? message}</p>}<div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]"><section className="space-y-6"><div className="rounded-xl border border-line bg-white p-6"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">Customer details</h2><span className="rounded-full bg-tint px-3 py-1 text-xs font-bold">{order.status}</span></div><form onSubmit={save} className="mt-5 space-y-4"><label className="block"><span className="field-label">Name</span><input className="field" required value={form.customer_name} onChange={(event) => setForm({ ...form, customer_name: event.target.value })} /></label><div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="field-label">Phone</span><input className="field" required value={form.customer_phone} onChange={(event) => setForm({ ...form, customer_phone: event.target.value })} /></label><label className="block"><span className="field-label">Email</span><input className="field" type="email" value={form.customer_email} onChange={(event) => setForm({ ...form, customer_email: event.target.value })} /></label></div><label className="block"><span className="field-label">Delivery address</span><textarea className="field min-h-28" required value={form.delivery_address} onChange={(event) => setForm({ ...form, delivery_address: event.target.value })} /></label><div className="flex flex-wrap gap-2"><button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save details"}</button><button type="button" className="btn btn-outline text-accent" onClick={remove}>Delete order</button></div></form></div><div className="rounded-xl border border-line bg-white p-6"><h2 className="text-xl font-bold">Items</h2><div className="mt-5 divide-y divide-line">{order.items.map((item) => { const qty = itemQuantities[item.id] ?? item.quantity; return <div className="flex flex-wrap items-center justify-between gap-4 py-4" key={item.id}><div><p className="font-semibold">{item.product_name}</p><p className="text-xs text-muted">PKR {Number(item.unit_price).toLocaleString("en-PK")} each</p></div><div className="flex items-center gap-3"><label className="flex items-center gap-2 text-xs text-muted"><span>Qty</span><input type="number" min={1} step={1} className="field min-h-0 w-20 py-1.5 text-center text-sm" value={qty} onChange={(event) => setItemQuantities({ ...itemQuantities, [item.id]: Math.max(1, Number(event.target.value) || 1) })} /></label><p className="w-28 text-right font-semibold">PKR {(Number(item.unit_price) * qty).toLocaleString("en-PK")}</p></div></div>; })}</div><div className="mt-5 flex justify-between border-t border-line pt-5 text-lg font-bold"><span>Total</span><span>PKR {order.items.reduce((sum, item) => sum + Number(item.unit_price) * (itemQuantities[item.id] ?? item.quantity), 0).toLocaleString("en-PK")}</span></div></div></section><aside className="space-y-6"><section className="relative rounded-xl border border-line bg-white p-6">{saving && <LoadingOverlay label="Updating order status" />}<h2 className="font-bold">Order status</h2><select aria-label="Order status" className="field mt-4" value={order.status} onChange={(event) => move(event.target.value)}>{["PENDING", "APPROVED", "SHIPPED", "DELIVERED", "CANCELLED"].map((s) => <option key={s} value={s}>{s}</option>)}</select></section></aside></div></main>;
}
