"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminOrders, adminRestoreSession, transitionAdminOrder, type AdminOrder, type AdminPage } from "@/lib/api";

const statuses = ["", "PENDING", "APPROVED", "SHIPPED", "DELIVERED", "CANCELLED"];

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<AdminPage<AdminOrder> | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const load = useCallback(() => adminOrders({ search: search || undefined, status: status || undefined, page_size: 100 }), [search, status]);
  useEffect(() => { adminRestoreSession().then(() => setReady(true)).catch(() => router.replace("/control-center/login")); }, [router]);
  useEffect(() => { if (!ready) return; void load().then(setOrders).catch((cause) => setError(cause instanceof Error ? cause.message : "Unable to load orders")); }, [ready, load]);

  async function changeStatus(order: AdminOrder, nextStatus: string) {
    setBusy(order.id); setError(null);
    try { const updated = await transitionAdminOrder(order.id, nextStatus); setOrders((current) => current ? { ...current, items: current.items.map((item) => item.id === updated.id ? updated : item) } : current); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to update order"); }
    finally { setBusy(null); }
  }

  return <main className="min-h-screen bg-paper"><div className="container-shell py-10"><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow uppercase tracking-[.2em] text-accent">Control center / Sales</p><h1 className="mt-2 text-4xl font-bold">Orders</h1><p className="mt-2 text-sm text-muted">Review orders and move them through fulfilment.</p></div><Link className="btn btn-outline" href="/control-center">Back to dashboard</Link></header>
    <section className="mt-8 rounded-xl border border-line bg-white p-6"><div className="flex flex-wrap gap-3"><input className="field max-w-md" placeholder="Search order number or customer" value={search} onChange={(event) => setSearch(event.target.value)} /><select className="field max-w-xs" value={status} onChange={(event) => setStatus(event.target.value)}>{statuses.map((item) => <option key={item} value={item}>{item || "All statuses"}</option>)}</select></div>{error && <p role="alert" className="mt-4 text-sm text-accent">{error}</p>}<div className="mt-6 overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="border-b border-line text-xs uppercase tracking-wider text-muted"><tr><th className="px-3 py-3">Order</th><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Items</th><th className="px-3 py-3">Total</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Next action</th></tr></thead><tbody className="divide-y divide-line">{orders?.items.map((order) => <tr key={order.id}><td className="px-3 py-4"><Link className="font-semibold underline-offset-4 hover:underline" href={`/control-center/orders/${order.id}`}>{order.order_number}</Link><p className="text-xs text-muted">{new Date(order.created_at).toLocaleString()}</p></td><td className="px-3 py-4"><p>{order.customer_name}</p><p className="text-xs text-muted">{order.customer_phone}</p></td><td className="px-3 py-4">{order.items.length}</td><td className="px-3 py-4">PKR {Number(order.total_amount).toLocaleString("en-PK")}</td><td className="px-3 py-4 font-semibold">{order.status}</td><td className="px-3 py-4"><NextAction order={order} busy={busy === order.id} onChange={(next) => changeStatus(order, next)} /></td></tr>)}</tbody></table>{orders?.items.length === 0 && <p className="py-10 text-center text-sm text-muted">No orders found.</p>}</div></section>
  </div></main>;
}

function NextAction({ order, busy, onChange }: { order: AdminOrder; busy: boolean; onChange: (status: string) => void }) {
  const next = order.status === "PENDING" ? "APPROVED" : order.status === "APPROVED" ? "SHIPPED" : order.status === "SHIPPED" ? "DELIVERED" : null;
  if (!next) return <span className="text-xs text-muted">No transition</span>;
  return <button className="btn btn-primary min-h-0 px-3 py-2 text-xs" disabled={busy} onClick={() => onChange(next)}>{busy ? "Saving…" : next === "APPROVED" ? "Approve" : `Mark ${next.toLowerCase()}`}</button>;
}
