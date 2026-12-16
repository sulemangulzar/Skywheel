import type { Metadata } from "next";
import { CartProvider } from "@/components/cart-provider";
import { StorefrontChrome } from "@/components/storefront-chrome";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SkyWheel Gujrat — Car Care, Tyres & Power Solutions",
    template: "%s | SkyWheel Gujrat",
  },
  description:
    "SkyWheel Gujrat at OPF Colony. Car wash, oil change, tyres, mechanic services, batteries, UPS, lithium batteries and inverters. Call 053-3707340.",
  applicationName: "SkyWheel Gujrat",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <CartProvider>
          <StorefrontChrome>{children}</StorefrontChrome>
        </CartProvider>
      </body>
    </html>
  );
}
