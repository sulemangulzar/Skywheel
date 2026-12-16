"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export function StorefrontChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/control-center");

  if (isAdmin) {
    return <div id="main-content">{children}</div>;
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only fixed top-2 left-2 z-50 bg-white p-3 focus:not-sr-only"
      >
        Skip to content
      </a>
      <Header />
      <div id="main-content" className="bg-background">
        {children}
      </div>
      <Footer />
      <CartDrawer />
    </>
  );
}
