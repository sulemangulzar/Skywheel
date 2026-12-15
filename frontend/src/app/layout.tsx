import type { Metadata } from "next";
import { CartProvider } from "@/components/cart-provider";
import { CartDrawer } from "@/components/cart-drawer";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "SkyWheel Gujrat — Car Care, Tyres & Power Solutions", template: "%s | SkyWheel Gujrat" },
  description: "SkyWheel Gujrat at OPF Colony. Car wash, oil change, tyres, mechanic services, batteries, UPS, lithium batteries and inverters. Call 053-3707340.",
  applicationName: "SkyWheel Gujrat",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><CartProvider><a href="#main-content" className="sr-only fixed top-2 left-2 z-50 bg-white p-3 focus:not-sr-only">Skip to content</a><Header /><div id="main-content" className="bg-background">{children}</div><Footer /><CartDrawer /></CartProvider></body></html>;
}
