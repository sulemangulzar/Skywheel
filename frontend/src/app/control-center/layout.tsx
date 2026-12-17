"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Boxes,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { adminLogout } from "@/lib/api";

const links = [
  { label: "Overview", href: "/control-center", icon: LayoutDashboard },
  { label: "Orders", href: "/control-center/orders", icon: ShoppingCart },
  { label: "Products", href: "/control-center/products", icon: Package },
  { label: "Inventory", href: "/control-center/inventory", icon: Boxes },
  { label: "Catalogue", href: "/control-center/catalogue", icon: FolderTree },
  { label: "Brands", href: "/control-center/brands", icon: Tag },
  { label: "Categories", href: "/control-center/categories", icon: FolderTree },
  { label: "Suppliers", href: "/control-center/suppliers", icon: Truck },
] as const;

export default function ControlCenterLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const menuRef = useRef<HTMLDialogElement>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  function closeMenu() {
    const dialog = menuRef.current;
    if (!dialog || !dialog.open) return;
    dialog.setAttribute("data-closing", "true");
    window.setTimeout(() => {
      dialog.removeAttribute("data-closing");
      dialog.close();
    }, 180);
  }

  if (pathname === "/control-center/login") {
    return <>{children}</>;
  }

  async function logout() {
    setLoggingOut(true);
    try {
      await adminLogout();
    } finally {
      router.replace("/control-center/login");
    }
  }

  function isActive(href: string) {
    if (href === "/control-center") return pathname === "/control-center";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b-[3px] border-accent bg-ink text-white shadow-sm">
        <div className="container-shell flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/control-center" className="flex items-center gap-3" aria-label="SkyWheel Control Center">
              <span className="text-base font-bold tracking-tight text-white sm:text-lg">
                Sky<span className="text-accent">Wheel</span>
              </span>
              <span className="hidden h-4 w-px bg-white/20 sm:block" />
              <span className="hidden text-xs font-medium uppercase tracking-[.16em] text-on-dark sm:inline">
                Control Center
              </span>
            </Link>
          </div>

          <nav aria-label="Admin navigation" className="hidden items-center gap-1 lg:flex">
            {links.map(({ label, href, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-white/15 text-white"
                      : "text-on-dark hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={14} aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded border border-white/20 px-3 py-1.5 text-xs font-semibold text-on-dark transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white sm:inline-flex"
            >
              View store
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="hidden items-center gap-1.5 rounded border border-white/20 px-3 py-1.5 text-xs font-semibold text-on-dark transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white sm:inline-flex disabled:opacity-60"
            >
              <LogOut size={13} aria-hidden="true" />
              {loggingOut ? "Signing out…" : "Sign out"}
            </button>
            <button
              type="button"
              onClick={() => menuRef.current?.showModal()}
              aria-label="Open admin navigation menu"
              className="inline-flex items-center justify-center rounded p-2 text-white hover:bg-white/10 lg:hidden"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={menuRef}
        onCancel={(event) => {
          event.preventDefault();
          closeMenu();
        }}
        className="mobile-drawer fixed inset-0 m-0 h-dvh max-h-dvh w-full max-w-none overflow-y-auto bg-paper p-6 text-ink"
        aria-label="Admin mobile navigation"
      >
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div className="flex items-center gap-3">
            <Logo onNavigate={closeMenu} />
            <span className="rounded bg-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Admin
            </span>
          </div>
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Close admin menu"
            className="rounded p-2 text-ink hover:bg-tint"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="mt-6 divide-y divide-line" aria-label="Admin mobile links">
          {links.map(({ label, href, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                onClick={closeMenu}
                className={`flex items-center justify-between py-4 text-base font-semibold transition-colors ${
                  active ? "text-accent" : "text-ink hover:text-accent"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} aria-hidden="true" />
                  {label}
                </span>
                {active && (
                  <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-bold text-accent">
                    Active
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 space-y-3">
          <Link
            href="/"
            onClick={() => menuRef.current?.close()}
            className="btn btn-dark w-full"
          >
            View public store
            <ArrowUpRight size={15} />
          </Link>
          <button
            type="button"
            onClick={logout}
            disabled={loggingOut}
            className="btn btn-outline w-full"
          >
            <LogOut size={15} aria-hidden="true" />
            {loggingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </dialog>

      {children}
    </div>
  );
}
