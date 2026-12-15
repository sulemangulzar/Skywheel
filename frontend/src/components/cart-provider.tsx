"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { products, type Product } from "@/lib/products";

export type CartItem = { product: Product; quantity: number };
type CheckoutSelection = { source: "cart" | "product"; items: CartItem[] };
type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  checkoutSelection: CheckoutSelection | null;
  checkoutCart: () => void;
  checkoutProduct: (product: Product, quantity?: number) => void;
  backToCart: () => void;
};
const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "skywheel-cart-v1";
let memoryCart = "[]";
let storageUnavailable = false;
const productCache = new Map<string, Product>();
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("skywheel-cart-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("skywheel-cart-change", callback);
  };
}
function snapshot() {
  if (storageUnavailable) return memoryCart;
  try { return localStorage.getItem(STORAGE_KEY) ?? "[]"; } catch { return memoryCart; }
}
type StoredCartEntry = { product_id: string; qty: number };

function save(items: CartItem[]) {
  items.forEach(({ product }) => productCache.set(product.id, product));
  const payload: StoredCartEntry[] = items.map(({ product, quantity }) => ({
    product_id: product.id,
    qty: quantity,
  }));
  memoryCart = JSON.stringify(payload);
  try { localStorage.setItem(STORAGE_KEY, memoryCart); } catch { storageUnavailable = true; }
  window.dispatchEvent(new Event("skywheel-cart-change"));
}
function parseCart(raw: string): CartItem[] {
  try {
    const stored: unknown = JSON.parse(raw);
    if (!Array.isArray(stored)) return [];
    const seen = new Set<string>();
    return stored.flatMap((entry) => {
      if (!entry || typeof entry !== "object") return [];
      const record = entry as Record<string, unknown>;
      const qty = typeof record.qty === "number" ? record.qty : record.quantity;
      if (!Number.isInteger(qty) || (qty as number) < 1) return [];

      let product: Product | undefined;
      if (typeof record.product_id === "string") {
        const matched = products.find((item) => item.id === record.product_id);
        if (matched) {
          product = matched;
        } else {
          product = productCache.get(record.product_id);
        }
      } else if (typeof record.id === "string") {
        product = products.find((item) => item.id === record.id && item.inStock) ?? productCache.get(record.id);
      }

      if (!product || !product.inStock || seen.has(product.id)) return [];
      seen.add(product.id);
      return [{ product, quantity: Math.min(20, qty as number) }];
    });
  } catch { return []; }
}
export function CartProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "[]");
  const items = useMemo(() => parseCart(raw), [raw]);
  const [isOpen, setOpen] = useState(false);
  const [checkoutSelection, setCheckoutSelection] = useState<CheckoutSelection | null>(null);
  function setIsOpen(value: boolean) {
    setOpen(value);
    if (!value) setCheckoutSelection(null);
  }
  function checkoutCart() {
    if (!parseCart(snapshot()).length) return;
    setCheckoutSelection({ source: "cart", items: [] });
    setOpen(true);
  }
  function checkoutProduct(product: Product, quantity = 1) {
    if (!product.inStock) return;
    const amount = Number.isFinite(quantity) ? Math.max(1, Math.min(20, Math.floor(quantity))) : 1;
    setCheckoutSelection({ source: "product", items: [{ product, quantity: amount }] });
    setOpen(true);
  }
  function addItem(product: Product, quantity = 1) {
    if (!product.inStock) return;
    const current = parseCart(snapshot());
    const existing = current.find((item) => item.product.id === product.id);
    const amount = Number.isFinite(quantity) ? Math.max(1, Math.floor(quantity)) : 1;
    save(existing ? current.map((item) => item.product.id === product.id ? { ...item, quantity: Math.min(20, item.quantity + amount) } : item) : [...current, { product, quantity: Math.min(20, amount) }]);
    setCheckoutSelection(null);
    setOpen(true);
  }
  function updateQuantity(id: string, quantity: number) {
    if (!Number.isFinite(quantity)) return;
    save(parseCart(snapshot()).map((item) => item.product.id === id ? { ...item, quantity: Math.min(20, Math.max(1, Math.floor(quantity))) } : item));
  }
  return <CartContext.Provider value={{ items, count: items.reduce((sum, item) => sum + item.quantity, 0), subtotal: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0), addItem, updateQuantity, removeItem: (id) => save(parseCart(snapshot()).filter((item) => item.product.id !== id)), clearCart: () => save([]), isOpen, setIsOpen, checkoutSelection, checkoutCart, checkoutProduct, backToCart: () => setCheckoutSelection(null) }}>{children}</CartContext.Provider>;
}
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
