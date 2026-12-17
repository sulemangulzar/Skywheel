"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import { LoadingOverlay, LoadingRows } from "@/components/loading-shimmer";
import {
  adminOrders,
  adminRestoreSession,
  deleteAdminOrder,
  transitionAdminOrder,
  type AdminOrder,
  type AdminPage,
} from "@/lib/api";

const statuses = ["", "PENDING", "APPROVED", "SHIPPED", "DELIVERED", "CANCELLED"];

function statusBadge(status: string) {
  switch (status) {
    case "DELIVERED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "SHIPPED":
    case "APPROVED":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "CANCELLED":
      return "border-red-200 bg-red-50 text-accent";
    default:
      return "border-amber-200 bg-amber-50 text-amber-800";
  }
}

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<AdminPage<AdminOrder> | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const load = useCallback(
    () =>
      adminOrders({
        search: search || undefined,
        status: status || undefined,
        page_size: 100,
      }),
    [search, status],
  );

  useEffect(() => {
    adminRestoreSession()
      .then(() => setReady(true))
      .catch(() => router.replace("/control-center/login"));
  }, [router]);

  useEffect(() => {
    if (!ready) return;
    void load()
      .then(setOrders)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Unable to load orders"),
      );
  }, [ready, load]);

  async function changeStatus(order: AdminOrder, nextStatus: string) {
    if (nextStatus === order.status) return;

    setBusy(order.id);
    setError(null);
    try {
      const updated = await transitionAdminOrder(order.id, nextStatus);
      setOrders((current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) =>
                item.id === updated.id ? updated : item,
              ),
            }
          : current,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update order");
    } finally {
      setBusy(null);
    }
  }

  async function removeOrder(order: AdminOrder) {
    if (!confirm(`Delete order ${order.order_number}? Pending or approved stock will be restored.`)) {
      return;
    }
    setBusy(order.id);
    setError(null);
    try {
      await deleteAdminOrder(order.id);
      setOrders((current) =>
        current
          ? {
              ...current,
              items: current.items.filter((item) => item.id !== order.id),
            }
          : current,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to delete order");
    } finally {
      setBusy(null);
    }
  }

  return (
    <main className="min-h-screen bg-paper">
      <div className="container-shell py-8 sm:py-10">
        <header className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow uppercase tracking-[.2em] text-accent">
              Control center / Sales
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Orders
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              Review orders and move them through fulfilment.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Link className="btn btn-primary w-full sm:w-auto" href="/control-center/orders/new">Add manual order</Link>
            <Link className="btn btn-outline w-full sm:w-auto" href="/control-center">
              <ArrowLeft size={15} aria-hidden="true" />
              Back to overview
            </Link>
          </div>
        </header>

        <section className="relative mt-6 rounded-xl border border-line bg-white p-4 sm:mt-8 sm:p-6">
          {busy && <LoadingOverlay label="Updating order" />}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1 sm:max-w-md">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                className="field search-input pl-10"
                placeholder="Search order number or customer"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <select
              className="field sm:max-w-xs"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item || "All statuses"}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-accent"
            >
              {error}
            </p>
          )}

          {/* Mobile card list */}
          <div className="mt-5 divide-y divide-line md:hidden">
            {orders?.items.map((order) => (
              <div key={order.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      className="text-base font-bold text-ink underline-offset-4 hover:underline"
                      href={`/control-center/orders/${order.id}`}
                    >
                      {order.order_number}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted" suppressHydrationWarning>
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${statusBadge(
                      order.status,
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-ink">{order.customer_name}</p>
                    <p className="text-xs text-muted">{order.customer_phone}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-ink">
                      PKR {Number(order.total_amount).toLocaleString("en-PK")}
                    </p>
                    <p className="text-xs text-muted">
                      {order.items.length} {order.items.length === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex gap-2">
                    <Link
                      href={`/control-center/orders/${order.id}`}
                      className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      disabled={busy === order.id}
                      onClick={() => removeOrder(order)}
                      className="btn btn-outline min-h-0 px-3 py-2 text-xs text-accent"
                    >
                      Delete
                    </button>
                  </div>
                  <StatusSelect
                    order={order}
                    busy={busy === order.id}
                    onChange={(next) => changeStatus(order, next)}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="mt-6 hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-3 py-3">Order</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Items</th>
                  <th className="px-3 py-3">Total</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Next action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders?.items.map((order) => (
                  <tr key={order.id} className="hover:bg-paper/50">
                    <td className="px-3 py-4">
                      <Link
                        className="font-semibold underline-offset-4 hover:underline"
                        href={`/control-center/orders/${order.id}`}
                      >
                        {order.order_number}
                      </Link>
                      <p className="text-xs text-muted" suppressHydrationWarning>
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </td>
                    <td className="px-3 py-4">
                      <p className="font-medium">{order.customer_name}</p>
                      <p className="text-xs text-muted">{order.customer_phone}</p>
                    </td>
                    <td className="px-3 py-4">{order.items.length}</td>
                    <td className="px-3 py-4 font-semibold">
                      PKR {Number(order.total_amount).toLocaleString("en-PK")}
                    </td>
                    <td className="px-3 py-4">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${statusBadge(
                          order.status,
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusSelect
                          order={order}
                          busy={busy === order.id}
                          onChange={(next) => changeStatus(order, next)}
                        />
                        <Link
                          href={`/control-center/orders/${order.id}`}
                          className="btn btn-outline min-h-0 px-3 py-2 text-xs"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={busy === order.id}
                          onClick={() => removeOrder(order)}
                          className="btn btn-outline min-h-0 px-3 py-2 text-xs text-accent"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!orders && <LoadingRows count={5} />}

          {orders?.items.length === 0 && (
            <p className="py-10 text-center text-sm text-muted">No orders found.</p>
          )}
        </section>
      </div>
    </main>
  );
}

function StatusSelect({
  order,
  busy,
  onChange,
}: {
  order: AdminOrder;
  busy: boolean;
  onChange: (status: string) => void;
}) {
  return (
    <select
      aria-label={`Status for order ${order.order_number}`}
      className="field min-h-0 w-auto py-1.5 pr-8 text-xs font-semibold"
      disabled={busy}
      value={order.status}
      onChange={(event) => onChange(event.target.value)}
    >
      {statuses
        .filter(Boolean)
        .map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
    </select>
  );
}
