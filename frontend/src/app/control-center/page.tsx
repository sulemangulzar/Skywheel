"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  Clock,
  DollarSign,
  FolderTree,
  LogOut,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import {
  adminCurrentUser,
  adminDashboardSummary,
  adminInventory,
  adminLogout,
  adminOrders,
  adminProducts,
  adminRestoreSession,
  managedAdmins,
  type AdminDashboardSummary,
  type AdminOrder,
  type AdminPage,
  type AdminProduct,
  type AdminUser,
  type InventoryItem,
  type ManagedAdmin,
} from "@/lib/api";

function money(value: string | number) {
  return `PKR ${Number(value).toLocaleString("en-PK")}`;
}

function orderBadgeClass(status: string) {
  switch (status) {
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "SHIPPED":
    case "APPROVED":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "CANCELLED":
      return "bg-red-50 text-accent border-red-200";
    default:
      return "bg-amber-50 text-amber-800 border-amber-200";
  }
}

export default function AdminDashboard() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [products, setProducts] = useState<AdminPage<AdminProduct> | null>(null);
  const [orders, setOrders] = useState<AdminPage<AdminOrder> | null>(null);
  const [inventory, setInventory] = useState<AdminPage<InventoryItem> | null>(null);
  const [admins, setAdmins] = useState<ManagedAdmin[]>([]);
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);

  useEffect(() => {
    adminRestoreSession()
      .then(() => adminCurrentUser())
      .then((currentAdmin) => {
        setAdmin(currentAdmin);
        setReady(true);
      })
      .catch(() => router.replace("/control-center/login"));
  }, [router]);

  useEffect(() => {
    if (!ready) return;
    Promise.all([
      adminProducts({ page_size: 5 }),
      adminOrders({ page_size: 5 }),
      adminInventory({ page_size: 5 }),
      managedAdmins(),
      adminDashboardSummary(),
    ])
      .then(([p, o, i, accountList, dashboardSummary]) => {
        setProducts(p);
        setOrders(o);
        setInventory(i);
        setAdmins(accountList);
        setSummary(dashboardSummary);
      })
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Unable to load dashboard"),
      );
  }, [ready]);

  async function logout() {
    await adminLogout();
    router.replace("/control-center/login");
  }

  if (!ready) {
    return (
      <main className="min-h-screen bg-paper">
        <div className="container-shell py-8 sm:py-10">
          <div className="space-y-3 border-b border-line pb-6">
            <div className="shimmer h-3 w-36 rounded" />
            <div className="shimmer h-9 w-48 rounded" />
            <div className="shimmer h-4 w-64 rounded" />
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="rounded-xl border border-line bg-white p-5">
                <div className="shimmer h-3 w-20 rounded" />
                <div className="shimmer mt-4 h-8 w-24 rounded" />
              </div>
            ))}
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="rounded-xl border border-line bg-white p-6">
                <div className="shimmer h-5 w-32 rounded" />
                <div className="mt-5 space-y-4">
                  <div className="shimmer h-12 w-full rounded" />
                  <div className="shimmer h-12 w-full rounded" />
                  <div className="shimmer h-12 w-full rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-paper">
      <div className="container-shell py-8 sm:py-10">
        <header className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow uppercase tracking-[.2em] text-accent">
              SkyWheel / Control Center
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Overview
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              Products, orders, stock and catalogue operations.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-tint px-3 py-1 font-semibold text-ink">
                {admin?.full_name}
              </span>
              <span className="rounded-full bg-ink px-3 py-1 font-semibold text-white">
                {admin?.role}
              </span>
              <span className="rounded-full border border-line bg-white px-3 py-1 text-muted">
                {admin?.email}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-outline w-full sm:w-auto"
            onClick={logout}
          >
            <LogOut size={15} aria-hidden="true" />
            Sign out
          </button>
        </header>

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-accent"
          >
            {error}
          </p>
        )}

        <section
          aria-label="Key metrics"
          className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5"
        >
          <Stat
            label="Order value"
            value={summary ? money(summary.total_revenue) : "—"}
            icon={<DollarSign size={16} />}
            className="col-span-2 sm:col-span-1"
          />
          <Stat
            label="All orders"
            value={summary?.total_orders ?? "—"}
            icon={<ShoppingCart size={16} />}
          />
          <Stat
            label="Pending orders"
            value={summary?.pending_orders ?? "—"}
            icon={<Clock size={16} />}
            highlight={Boolean(summary && summary.pending_orders > 0)}
          />
          <Stat
            label="Active products"
            value={summary?.active_products ?? "—"}
            icon={<Package size={16} />}
          />
          <Stat
            label="Low stock"
            value={summary?.low_stock_products ?? "—"}
            icon={<AlertTriangle size={16} />}
            highlight={Boolean(summary && summary.low_stock_products > 0)}
          />
        </section>

        <section
          aria-label="Quick actions"
          className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {[
            { label: "Manage orders", href: "/control-center/orders", icon: ShoppingCart },
            { label: "Manage products", href: "/control-center/products", icon: Package },
            { label: "Stock & inventory", href: "/control-center/inventory", icon: Boxes },
            { label: "Catalogue data", href: "/control-center/catalogue", icon: FolderTree },
          ].map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center justify-between rounded-xl border border-line bg-white p-4 text-sm font-semibold text-ink transition-colors hover:border-ink/30 hover:bg-tint/40"
            >
              <span className="flex items-center gap-2.5">
                <Icon size={16} className="text-accent" aria-hidden="true" />
                {label}
              </span>
              <ArrowRight
                size={14}
                className="text-muted transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          ))}
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-2">
          <Panel title="Recent orders" action="View all" href="/control-center/orders">
            <div className="divide-y divide-line">
              {orders?.items.map((order) => (
                <Link
                  href={`/control-center/orders/${order.id}`}
                  className="flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-paper/60"
                  key={order.id}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-ink">{order.order_number}</p>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${orderBadgeClass(
                          order.status,
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {order.customer_name}
                    </p>
                  </div>
                  <strong className="shrink-0 text-sm text-ink">
                    {money(order.total_amount)}
                  </strong>
                </Link>
              )) ?? (
                <div className="space-y-3 py-4">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="shimmer h-12 w-full rounded" />
                  ))}
                </div>
              )}
              {orders?.items.length === 0 && (
                <p className="py-6 text-sm text-muted">No orders yet.</p>
              )}
            </div>
          </Panel>

          <Panel title="Products" action="Manage" href="/control-center/products">
            <div className="divide-y divide-line">
              {products?.items.map((product) => (
                <div
                  className="flex items-center justify-between gap-4 py-3.5"
                  key={product.id}
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{product.name}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {product.code} ·{" "}
                      <span
                        className={
                          product.is_active ? "text-emerald-700 font-medium" : "text-muted"
                        }
                      >
                        {product.is_active ? "Active" : "Inactive"}
                      </span>
                    </p>
                  </div>
                  <strong className="shrink-0 text-sm text-ink">
                    {money(product.sell_price)}
                  </strong>
                </div>
              )) ?? (
                <div className="space-y-3 py-4">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="shimmer h-12 w-full rounded" />
                  ))}
                </div>
              )}
              {products?.items.length === 0 && (
                <p className="py-6 text-sm text-muted">No products yet.</p>
              )}
            </div>
          </Panel>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <Panel
            title="Stock watch"
            action="Open inventory"
            href="/control-center/inventory"
          >
            <div className="divide-y divide-line">
              {inventory?.items.map((item) => {
                const isLow = item.quantity <= item.alert_quantity;
                return (
                  <div
                    className="flex items-center justify-between gap-4 py-3.5"
                    key={item.id}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{item.name}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {item.code} · {item.stock_status.replaceAll("_", " ")}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                        isLow
                          ? "bg-red-50 text-accent"
                          : "bg-tint text-ink"
                      }`}
                    >
                      {item.quantity} units
                    </span>
                  </div>
                );
              }) ?? (
                <div className="space-y-3 py-4">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="shimmer h-12 w-full rounded" />
                  ))}
                </div>
              )}
            </div>
          </Panel>

          <Panel title="Admin accounts" action="Read-only" href="/control-center">
            <div className="divide-y divide-line">
              {admins.map((account) => (
                <div
                  className="flex items-center justify-between gap-4 py-3.5"
                  key={account.id}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-tint text-ink">
                      <Users size={14} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">
                        {account.full_name}
                      </p>
                      <p className="truncate text-xs text-muted">{account.email}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded bg-paper px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-ink">
                    {account.role}
                  </span>
                </div>
              ))}
            </div>
          </Panel>
        </section>
      </div>
    </main>
  );
}

function Stat({
  label,
  value,
  icon,
  highlight = false,
  className = "",
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  highlight?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-line bg-white p-4 sm:p-5 ${
        highlight ? "border-l-[3px] border-l-accent" : ""
      } ${className}`}
    >
      <div className="flex items-center justify-between text-muted">
        <p className="text-[11px] font-semibold uppercase tracking-wider">{label}</p>
        <span className={highlight ? "text-accent" : "text-subtle"}>{icon}</span>
      </div>
      <p className="mt-2.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        {value}
      </p>
    </div>
  );
}

function Panel({
  title,
  action,
  href,
  children,
}: {
  title: string;
  action: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-line bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-line pb-3.5">
        <h2 className="text-base font-bold text-ink sm:text-lg">{title}</h2>
        <Link
          href={href}
          className="text-xs font-bold uppercase tracking-wider text-accent hover:underline"
        >
          {action}
        </Link>
      </div>
      {children}
    </div>
  );
}
