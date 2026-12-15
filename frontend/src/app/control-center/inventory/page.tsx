"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { adjustAdminInventory, adminInventory, adminRestoreSession, type AdminPage, type InventoryItem } from "@/lib/api";

export default function InventoryPage() {
  const router = useRouter();
  const [data, setData] = useState<AdminPage<InventoryItem> | null>(null);
  const [search, setSearch] = useState("");
  const [lowStock, setLowStock] = useState(false);
  const [page, setPage] = useState(1);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adjusting, setAdjusting] = useState<string | null>(null);
  const [quantity, setQuantity] = useState("1");

  const load = useCallback(() => adminInventory({ search: search || undefined, low_stock: lowStock, page, page_size: 20 }), [search, lowStock, page]);
  useEffect(() => { adminRestoreSession().then(() => setReady(true)).catch(() => router.replace("/control-center/login")); }, [router]);
  useEffect(() => { if (!ready) return; void load().then(setData).catch((cause) => setError(cause instanceof Error ? cause.message : "Unable to load inventory")); }, [ready, load]);
  async function adjust(id: string, type: "ADD" | "REMOVE" | "SET") { try { await adjustAdminInventory(id, { adjustment_type: type, quantity: Number(quantity), reason: "Admin inventory adjustment" }); setAdjusting(null); await load().then(setData); } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to adjust stock"); } }

  return <main className="container-shell py-10"><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow uppercase tracking-[.2em] text-accent">Control center / Operations</p><h1 className="mt-2 text-4xl font-bold">Inventory</h1><p className="mt-2 text-sm text-muted">Search stock levels and record controlled adjustments.</p></div><Link className="btn btn-outline" href="/control-center">Back to overview</Link></header><section className="mt-8 rounded-xl border border-line bg-white p-6"><div className="flex flex-wrap gap-3"><input className="field max-w-md" placeholder="Search product or code" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /><label className="flex items-center gap-2 rounded border border-line px-3 text-sm"><input type="checkbox" checked={lowStock} onChange={(event) => { setLowStock(event.target.checked); setPage(1); }} />Low stock only</label></div>{error && <p className="mt-4 text-sm text-accent">{error}</p>}<div className="mt-6 overflow-x-auto"><table className="w-full min-w-[800px] text-left text-sm"><thead className="border-b border-line text-xs uppercase tracking-wider text-muted"><tr><th className="px-3 py-3">Product</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Quantity</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Adjust</th></tr></thead><tbody className="divide-y divide-line">{data?.items.map((item) => <tr key={item.id}><td className="px-3 py-4"><p className="font-semibold">{item.name}</p><p className="text-xs text-muted">{item.code}</p></td><td className="px-3 py-4">{item.category}</td><td className="px-3 py-4 font-bold">{item.quantity}</td><td className={item.stock_status === "IN_STOCK" ? "px-3 py-4" : "px-3 py-4 font-semibold text-accent"}>{item.stock_status}</td><td className="px-3 py-4">{adjusting === item.id ? <div className="flex flex-wrap gap-2"><input className="field w-24" type="number" min="0" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} /><button className="btn btn-dark min-h-0 px-3 py-2 text-xs" onClick={() => adjust(item.id, "ADD")}>Add</button><button className="btn btn-outline min-h-0 px-3 py-2 text-xs" onClick={() => adjust(item.id, "REMOVE")}>Remove</button><button className="btn btn-outline min-h-0 px-3 py-2 text-xs" onClick={() => setAdjusting(null)}>Cancel</button></div> : <button className="btn btn-outline min-h-0 px-3 py-2 text-xs" onClick={() => setAdjusting(item.id)}>Adjust</button>}</td></tr>)}</tbody></table>{data?.items.length === 0 && <p className="py-10 text-center text-sm text-muted">No inventory records found.</p>}{data && data.total_pages > 1 && <div className="mt-6 flex items-center justify-between border-t border-line pt-4"><p className="text-xs text-muted">Page {data.page} of {data.total_pages} · {data.total} inventory records</p><div className="flex gap-2"><button className="btn btn-outline min-h-0 px-3 py-2 text-xs" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button><button className="btn btn-outline min-h-0 px-3 py-2 text-xs" disabled={page >= data.total_pages} onClick={() => setPage((current) => current + 1)}>Next</button></div></div>}</div></section></main>;
}
