import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/utils";

export type OrderItem = { product: Product; quantity: number };
export type CustomerDetails = { name: string; phone: string; address: string; city: string; province: string };

export const provinces: string[] = [
  "Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan",
  "Islamabad Capital Territory", "Azad Jammu & Kashmir", "Gilgit-Baltistan",
];

function validCustomerPhone(value: string): boolean {
  if (!/^\+?[\d\s().-]+$/.test(value)) return false;
  const compact = value.replace(/[\s().-]/g, "");
  return /^(?:03\d{9}|(?:\+92|0092|92)3\d{9})$/.test(compact);
}

export function validateCustomer(details: CustomerDetails): Partial<Record<keyof CustomerDetails, string>> {
  const errors: Partial<Record<keyof CustomerDetails, string>> = {};
  const name = details.name.trim();
  const address = details.address.trim();
  const city = details.city.trim();
  if (name.length < 2 || name.length > 100 || !/\p{L}/u.test(name)) errors.name = "Enter your name (2–100 characters).";
  if (details.phone.trim().length > 32 || !validCustomerPhone(details.phone.trim())) errors.phone = "Enter a Pakistani mobile number: 03XXXXXXXXX or +923XXXXXXXXX.";
  if (address.length < 10 || address.length > 500 || !/\p{L}/u.test(address)) errors.address = "Enter a delivery address with street and area (10–500 characters).";
  if (city.length < 2 || city.length > 100 || !/\p{L}/u.test(city)) errors.city = "Enter your city (2–100 characters).";
  if (!provinces.includes(details.province.trim())) errors.province = "Select your province or territory.";
  return errors;
}

export function createOrderReference(): string {
  return `SW-${globalThis.crypto.randomUUID().toUpperCase()}`;
}

export function normalizeWhatsAppNumber(value: string): string | null {
  const trimmed = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(trimmed)) return null;
  const digits = trimmed.replace(/[\s().+-]/g, "").replace(/^00/, "");
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

export function buildWhatsAppUrl(number: string, message: string): string {
  const digits = normalizeWhatsAppNumber(number);
  if (!digits) throw new Error("WhatsApp ordering is not configured yet");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildOrderMessage({ reference, customer, items, origin }: {
  reference: string; customer: CustomerDetails; items: OrderItem[]; origin: string;
}): string {
  const site = new URL(origin);
  if (!["https:", "http:"].includes(site.protocol)) throw new Error("A valid website origin is required.");
  if (!items.length) throw new Error("Add at least one product to your request.");
  let total = 0;
  const lines = items.map(({ product, quantity }, index) => {
    if (!Number.isSafeInteger(quantity) || quantity < 1 || !Number.isFinite(product.price) || product.price < 0) throw new Error("Check product prices and quantities before continuing.");
    const price = Math.round(product.price);
    const lineTotal = price * quantity;
    total += lineTotal;
    if (!Number.isSafeInteger(lineTotal) || !Number.isSafeInteger(total)) throw new Error("The product total cannot be calculated safely.");
    return `${index + 1}. ${product.brand} ${product.name}\nSize: ${product.size}\n${new URL(`/product/${encodeURIComponent(product.slug)}`, site.origin).href}\nQuantity: ${quantity}\nUnit price: PKR ${formatPrice(price)}\nLine total: PKR ${formatPrice(lineTotal)}`;
  });
  return [
    "Hello SkyWheel, I would like to request these products.",
    `Order Reference: ${reference}\nLocally generated request reference only; not a confirmed or persisted order.`,
    `Name: ${customer.name.trim()}\nPhone: ${customer.phone.trim()}\nAddress: ${customer.address.trim()}\nCity: ${customer.city.trim()}\nProvince: ${customer.province.trim()}`,
    ...lines,
    `Total (products only): PKR ${formatPrice(total)}`,
    "Sample local catalog prices only, not server-verified. Delivery charges, final prices, availability and fitment are subject to team confirmation. No payment has been taken; this request does not confirm an order.",
  ].join("\n\n");
}
