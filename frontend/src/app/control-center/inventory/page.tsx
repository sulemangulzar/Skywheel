"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import { LoadingOverlay, LoadingRows } from "@/components/loading-shimmer";
import {
  adjustAdminInventory,
  adminInventory,
  adminRestoreSession,
  type AdminPage,
  type InventoryItem,
} from "@/lib/api";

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

  const load = useCallback(
    () =>
      adminInventory({
        search: search || undefined,
        low_stock: lowStock,
        page,
        page_size: 20,
      }),
    [search, lowStock, page],
  );

  useEffect(() => {
    adminRestoreSession()
      .then(() => setReady(true))
      .catch(() => router.replace("/control-center/login"));
  }, [router]);

  useEffect(() => {
    if (!ready) return;
    void load()
      .then(setData)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Unable to load inventory"),
      );
  }, [ready, load]);

  async function adjust(id: string, type: "ADD" | "REMOVE" | "SET") {
    try {
      await adjustAdminInventory(id, {
        adjustment_type: type,
        quantity: Number(quantity),
        reason: "Admin inventory adjustment",
      });
      setAdjusting(null);
      await load().then(setData);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to adjust stock");
    }
  }

  return (
    <main className="min-h-screen bg-paper">
      <div className="container-shell py-8 sm:py-10">
        <header className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow uppercase tracking-[.2em] text-accent">
              Control center / Operations
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Inventory
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              Search stock levels and record controlled adjustments.
            </p>
          </div>
          <Link className="btn btn-outline w-full sm:w-auto" href="/control-center">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to overview
          </Link>
        </header>

        <section className="relative mt-6 rounded-xl border border-line bg-white p-4 sm:mt-8 sm:p-6">
          {adjusting && <LoadingOverlay label="Updating inventory" />}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1 sm:max-w-md">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                className="field search-input pl-10"
                placeholder="Search product or code"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />
            </div>
            <label className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded border border-line px-4 text-sm font-medium text-ink hover:bg-paper">
              <input
                type="checkbox"
                className="size-4 accent-accent"
                checked={lowStock}
                onChange={(event) => {
                  setLowStock(event.target.checked);
                  setPage(1);
                }}
              />
              Low stock only
            </label>
          </div>

          {error && (
            <p className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-accent">
              {error}
            </p>
          )}

          {/* Mobile card list */}
          <div className="mt-5 divide-y divide-line md:hidden">
            {data?.items.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{item.name}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.code} · {item.category}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      item.stock_status === "IN_STOCK"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-accent"
                    }`}
                  >
                    {item.quantity} units
                  </span>
                </div>

                <div className="mt-3">
                  {adjusting === item.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        className="field w-24"
                        type="number"
                        min="0"
                        step="any"
                        value={quantity}
                        onChange={(event) => setQuantity(event.target.value)}
                      />
                      <button
                        className="btn btn-dark min-h-0 px-3 py-2 text-xs"
                        onClick={() => adjust(item.id, "ADD")}
                      >
                        Add
                      </button>
                      <button
                        className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                        onClick={() => adjust(item.id, "REMOVE")}
                      >
                        Remove
                      </button>
                      <button
                        className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                        onClick={() => setAdjusting(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                      onClick={() => setAdjusting(item.id)}
                    >
                      Adjust stock
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="mt-6 hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-3 py-3">Product</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Quantity</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data?.items.map((item) => (
                  <tr key={item.id} className="hover:bg-paper/50">
                    <td className="px-3 py-4">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-xs text-muted">{item.code}</p>
                    </td>
                    <td className="px-3 py-4">{item.category}</td>
                    <td className="px-3 py-4 font-bold">{item.quantity}</td>
                    <td className="px-3 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          item.stock_status === "IN_STOCK"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-accent"
                        }`}
                      >
                        {item.stock_status.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      {adjusting === item.id ? (
                        <div className="flex flex-wrap gap-2">
                          <input
                            className="field w-24"
                            type="number"
                            min="0"
                            step="any"
                            value={quantity}
                            onChange={(event) => setQuantity(event.target.value)}
                          />
                          <button
                            className="btn btn-dark min-h-0 px-3 py-2 text-xs"
                            onClick={() => adjust(item.id, "ADD")}
                          >
                            Add
                          </button>
                          <button
                            className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                            onClick={() => adjust(item.id, "REMOVE")}
                          >
                            Remove
                          </button>
                          <button
                            className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                            onClick={() => setAdjusting(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                          onClick={() => setAdjusting(item.id)}
                        >
                          Adjust
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!data && <LoadingRows count={5} />}

          {data?.items.length === 0 && (
            <p className="py-10 text-center text-sm text-muted">
              No inventory records found.
            </p>
          )}

          {data && data.total_pages > 1 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <p className="text-xs text-muted">
                Page {data.page} of {data.total_pages} · {data.total} inventory records
              </p>
              <div className="flex gap-2">
                <button
                  className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </button>
                <button
                  className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                  disabled={page >= data.total_pages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
