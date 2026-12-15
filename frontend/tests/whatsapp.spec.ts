import { expect, test, type Locator, type Page } from "@playwright/test";
import { products } from "../src/lib/products";
import { business } from "../src/lib/business";
import {
  buildOrderMessage, buildWhatsAppUrl, createOrderReference,
  normalizeWhatsAppNumber, provinces, validateCustomer,
  type CustomerDetails, type OrderItem,
} from "../src/lib/whatsapp";

const customer: CustomerDetails = {
  name: "Raven Mayer", phone: "03333333333",
  address: "123 Test Street OPF Colony", city: "Gujrat", province: "Punjab",
};
const recipient = business.whatsappNumber;
const submitName = recipient ? "Confirm order" : "Prepare order details";
const available = products.filter((product) => product.inStock);
const product = available[0];
const other = available[1];
const orderItems: OrderItem[] = [{ product, quantity: 2 }, { product: other, quantity: 1 }];
type CapturedWindow = Window & { whatsappOpens: { url: string; target?: string; features?: string }[] };

async function fillCustomer(scope: Locator) {
  await scope.getByLabel("Name", { exact: true }).fill(customer.name);
  await scope.getByLabel("Phone number", { exact: true }).fill(customer.phone);
  await scope.getByLabel("Delivery address", { exact: true }).fill(customer.address);
  await scope.getByLabel("City", { exact: true }).fill(customer.city);
  await scope.getByLabel("Province / territory", { exact: true }).selectOption(customer.province);
}

async function expectEmptyCustomer(scope: Locator) {
  for (const label of ["Name", "Phone number", "Delivery address", "City", "Province / territory"]) {
    await expect(scope.getByLabel(label, { exact: true })).toHaveValue("");
  }
  await expect(scope.getByLabel("Prepared message preview", { exact: true })).toHaveCount(0);
}

async function seedCart(page: Page, items = orderItems) {
  await page.addInitScript((stored) => {
    localStorage.setItem("skywheel-cart-v1", JSON.stringify(stored));
  }, items.map(({ product: item, quantity }) => ({ id: item.id, quantity })));
}

async function openCart(page: Page, count: number) {
  await page.getByRole("button", { name: `Open cart, ${count} items`, exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Your cart", exact: true });
  await expect(dialog).toBeVisible();
  return dialog;
}

async function cartCheckout(page: Page, count = 3) {
  const cart = await openCart(page, count);
  await cart.getByRole("button", { name: "Place order on WhatsApp", exact: true }).click();
  return page.getByRole("dialog", { name: "Confirm order", exact: true });
}

async function openedUrls(page: Page) {
  return page.evaluate(() => (window as unknown as CapturedWindow).whatsappOpens);
}

async function expectNoStoredCustomer(page: Page) {
  const stored = await page.evaluate(() => {
    const entries = (storage: Storage) => Array.from({ length: storage.length }, (_, i) => {
      const key = storage.key(i)!;
      return [key, storage.getItem(key)];
    });
    return JSON.stringify({ local: entries(localStorage), session: entries(sessionStorage) });
  });
  for (const value of Object.values(customer)) expect(stored).not.toContain(value);
}

test.describe("WhatsApp pure helpers", () => {
  test("uses the corrected public WhatsApp destination and preserves the landline", () => {
    expect(recipient).toBe("923186807809");
    expect(normalizeWhatsAppNumber(recipient)).toBe("923186807809");
    expect(new URL(buildWhatsAppUrl(recipient, "test")).pathname).toBe("/923186807809");
    expect(business.phone).toBe("053-3707340");
    expect(business.phoneHref).toBe("tel:+92533707340");
  });
  test("formats exact item quantities, PKR prices and canonical product links", () => {
    const message = buildOrderMessage({ reference: "SW-TEST", customer, items: orderItems, origin: "https://shop.example/nested?ignored=1" });
    expect(message).toContain("Order Reference: SW-TEST\n");
    expect(message).toContain("Name: Raven Mayer\nPhone: 03333333333\nAddress: 123 Test Street OPF Colony\nCity: Gujrat\nProvince: Punjab");
    expect(message).toContain(`1. ${product.brand} ${product.name}\nSize: ${product.size}\nhttps://shop.example/product/${product.slug}\nQuantity: 2\nUnit price: PKR 24,500\nLine total: PKR 49,000`);
    expect(message).toContain(`2. ${other.brand} ${other.name}\nSize: ${other.size}\nhttps://shop.example/product/${other.slug}\nQuantity: 1\nUnit price: PKR 42,500\nLine total: PKR 42,500`);
    expect(message).toContain("Total (products only): PKR 91,500");
  });

  test("rounds unit prices before calculating line and order totals", () => {
    const message = buildOrderMessage({ reference: "SW-ROUND", customer, items: [{ product: { ...product, price: 1234.6 }, quantity: 3 }], origin: "http://localhost:3100" });
    expect(message).toContain("Unit price: PKR 1,235\nLine total: PKR 3,705");
    expect(message).toContain("Total (products only): PKR 3,705");
  });

  test("safely encodes Unicode, ampersands, literal entities and newlines as one text parameter", () => {
    const specialCustomer = { ...customer, name: "راون & Zoë &amp; 李\nSecond line", address: "123 Street & lane\nFloor #2?x=1&text=override" };
    const specialProduct = { ...product, name: "Élan & 輪\nEdition", slug: "wheel & 輪?#" };
    const message = buildOrderMessage({ reference: "SW-UNICODE", customer: specialCustomer, items: [{ product: specialProduct, quantity: 2 }], origin: "https://shop.example" });
    expect(message).toContain(`Name: ${specialCustomer.name}\n`);
    expect(message).toContain(`Address: ${specialCustomer.address}\n`);
    expect(message).toContain(`https://shop.example/product/${encodeURIComponent(specialProduct.slug)}`);
    const raw = buildWhatsAppUrl("+92 (300) 123-4567", message);
    expect(raw).toBe(`https://wa.me/923001234567?text=${encodeURIComponent(message)}`);
    expect(raw).toContain("%0A");
    expect(raw).toContain("%26");
    const url = new URL(raw);
    expect([...url.searchParams.keys()]).toEqual(["text"]);
    expect(url.searchParams.get("text")).toBe(message);
    expect(url.hash).toBe("");
  });

  test("normalizes international recipients and rejects missing or malformed numbers", () => {
    for (const value of ["+92 (300) 123-4567", "0092 300 1234567", " 923001234567 "]) {
      expect(normalizeWhatsAppNumber(value)).toBe("923001234567");
    }
    for (const value of ["", "   ", "03333333333", "123", "+00012345678", "1234567890123456", "92abc3001234567", "923001234567?text=x", "++923001234567"]) {
      expect(normalizeWhatsAppNumber(value)).toBeNull();
      expect(() => buildWhatsAppUrl(value, "test")).toThrow("not configured");
    }
  });

  test("validates every supported province and required customer fields", () => {
    expect(validateCustomer(customer)).toEqual({});
    for (const province of provinces) expect(validateCustomer({ ...customer, province })).toEqual({});
    for (const province of ["", "punjab", "Atlantis"]) expect(validateCustomer({ ...customer, province })).toHaveProperty("province");
    expect(Object.keys(validateCustomer({ name: "", phone: "", address: "", city: "", province: "" })).sort()).toEqual(["address", "city", "name", "phone", "province"]);
    for (const phone of ["03", "0333333333", "033333333333", "not-a-phone"]) expect(validateCustomer({ ...customer, phone })).toHaveProperty("phone");
    expect(validateCustomer({ ...customer, name: "راون 李", phone: "+92 333 3333333" })).toEqual({});
  });

  test("accepts only complete Pakistani mobile numbers for customers", () => {
    for (const phone of ["03001234567", "+923001234567", "923001234567", "00923001234567", "+92 300 1234567", "0300-1234567"]) {
      expect(validateCustomer({ ...customer, phone }), phone).not.toHaveProperty("phone");
    }
    for (const phone of ["+14155552671", "+447911123456", "+919876543210", "04123456789", "+92318680709", "0333333333", "033333333333", "0300abc1234567"]) {
      expect(validateCustomer({ ...customer, phone }), phone).toHaveProperty("phone");
    }
  });

  test("generates unique local order references", () => {
    const references = Array.from({ length: 1000 }, () => createOrderReference());
    expect(new Set(references).size).toBe(references.length);
    for (const reference of references) expect(reference).toMatch(/^SW-[0-9A-F]{8}-[0-9A-F]{4}-4[0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/);
  });

  test("rejects empty items, invalid quantities, unsafe prices and invalid origins", () => {
    const build = (items: OrderItem[], origin = "https://shop.example") => buildOrderMessage({ reference: "SW-INVALID", customer, items, origin });
    expect(() => build([])).toThrow();
    for (const quantity of [0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) expect(() => build([{ product, quantity }])).toThrow();
    for (const price of [-1, NaN, Infinity, Number.MAX_SAFE_INTEGER]) expect(() => build([{ product: { ...product, price }, quantity: 2 }])).toThrow();
    for (const origin of ["not a URL", "javascript:alert(1)", "file:///tmp/shop", "ftp://shop.example"]) expect(() => build(orderItems, origin)).toThrow();
  });
});

test.describe("WhatsApp checkout browser flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as CapturedWindow).whatsappOpens = [];
      window.open = (url, target, features) => {
        (window as unknown as CapturedWindow).whatsappOpens.push({ url: String(url), target, features });
        return null;
      };
    });
    // Defense in depth: even an accidental link click must not contact WhatsApp.
    await page.route(/https?:\/\/(?:wa\.me|(?:[\w-]+\.)?whatsapp\.com)(?:\/|$)/, (route) => route.abort());
  });

  test("direct product checkout uses selected quantity without changing an existing cart", async ({ page }) => {
    await seedCart(page, [{ product: other, quantity: 3 }]);
    await page.goto(`/product/${product.slug}`);
    await expect(page.getByRole("button", { name: "Open cart, 3 items", exact: true })).toBeVisible();
    const before = await page.evaluate(() => localStorage.getItem("skywheel-cart-v1"));
    await page.getByLabel("Quantity", { exact: true }).fill("2");
    await page.getByRole("button", { name: "Buy now on WhatsApp", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Confirm order", exact: true });
    await dialog.locator("summary").filter({ hasText: "Review products" }).click();
    const list = dialog.getByRole("list");
    await expect(list.getByText(`${product.brand} ${product.name}`, { exact: false })).toBeVisible();
    await expect(list).toContainText("Qty 2");
    await expect(list).toContainText("PKR 49,000");
    await expect(list).not.toContainText(other.name);
    await fillCustomer(dialog);
    await dialog.getByRole("button", { name: submitName, exact: true }).click();
    await expect(dialog.getByLabel("Prepared message preview", { exact: true })).toHaveValue(/Quantity: 2/);
    await dialog.getByRole("button", { name: "Close order confirmation", exact: true }).click();
    expect(await page.evaluate(() => localStorage.getItem("skywheel-cart-v1"))).toBe(before);
    const cart = await openCart(page, 3);
    await expect(cart.getByRole("link", { name: `${other.brand} ${other.name}`, exact: true })).toBeVisible();
    await expect(cart.getByLabel("Quantity 3", { exact: true })).toBeVisible();
    await expect(cart.getByRole("link", { name: `${product.brand} ${product.name}`, exact: true })).toHaveCount(0);
  });

  test("validates, prepares without sending, retries the same reference and invalidates edits", async ({ page }, testInfo) => {
    await seedCart(page);
    await page.goto("/shop");
    const cart = await openCart(page, 3);
    await page.evaluate(async () => { await Promise.all(document.getAnimations().map((animation) => animation.finished)); });
    await page.screenshot({ path: testInfo.outputPath("cart-popup.png") });
    await cart.getByRole("button", { name: "Place order on WhatsApp", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Confirm order", exact: true });
    await expect(dialog).toBeVisible();
    await expect.poll(() => openedUrls(page)).toEqual([]);
    await dialog.getByRole("button", { name: submitName, exact: true }).click();
    await expect(dialog.getByLabel("Name", { exact: true })).toHaveAttribute("aria-invalid", "true");
    await expect(dialog.getByLabel("Province / territory", { exact: true })).toHaveAttribute("aria-invalid", "true");
    await expect(dialog.getByLabel("Prepared message preview", { exact: true })).toHaveCount(0);
    expect(await openedUrls(page)).toEqual([]);
    await fillCustomer(dialog);
    await page.screenshot({ path: testInfo.outputPath("confirm-order.png") });
    await dialog.getByRole("button", { name: submitName, exact: true }).click();
    const preview = dialog.getByLabel("Prepared message preview", { exact: true });
    await expect(preview).toHaveAttribute("readonly", "");
    await expect(preview).toHaveValue(/Name: Raven Mayer/);
    const message = await preview.inputValue();
    const reference = message.match(/Order Reference: (SW-[A-F0-9-]+)/)?.[1];
    expect(reference).toBeTruthy();
    expect(message).toContain("Total (products only): PKR 91,500");
    expect(message).toContain(`${new URL(page.url()).origin}/product/${product.slug}`);
    await expect(dialog.getByRole("status").filter({ hasText: "not sent or confirmed" })).toBeVisible();
    if (recipient) {
      const opens = await openedUrls(page);
      expect(opens).toEqual([{ url: buildWhatsAppUrl(recipient, message), target: "_blank", features: "noopener,noreferrer" }]);
      const url = new URL(opens[0].url);
      expect(url.origin).toBe("https://wa.me");
      expect(url.pathname).toBe(`/${recipient}`);
      expect(url.pathname).toBe("/923186807809");
      expect([...url.searchParams.keys()]).toEqual(["text"]);
      expect(url.searchParams.get("text")).toBe(message);
      await expect(dialog.getByRole("link", { name: "Continue to WhatsApp", exact: true })).toHaveAttribute("href", opens[0].url);
    } else {
      await expect(dialog.getByRole("note")).toContainText("WhatsApp ordering is not configured yet");
      await expect(dialog.getByRole("link", { name: /^Call / })).toHaveAttribute("href", /^tel:/);
      await expect(dialog.locator('a[href*="wa.me"], a[href*="whatsapp.com"]')).toHaveCount(0);
      expect(await openedUrls(page)).toEqual([]);
    }
    await expectNoStoredCustomer(page);
    await dialog.getByRole("button", { name: submitName, exact: true }).click();
    await expect(preview).toHaveValue(message);
    expect((await openedUrls(page)).length).toBe(recipient ? 2 : 0);
    await dialog.getByLabel("City", { exact: true }).fill("Lahore");
    await expect(preview).toHaveCount(0);
    await expect(dialog.getByRole("link", { name: "Continue to WhatsApp", exact: true })).toHaveCount(0);
    expect((await openedUrls(page)).length).toBe(recipient ? 2 : 0);
    await dialog.getByRole("button", { name: submitName, exact: true }).click();
    await expect(preview).toHaveValue(/City: Lahore/);
    expect(await preview.inputValue()).not.toContain(`Order Reference: ${reference}\n`);
    await expectNoStoredCustomer(page);
  });

  test("back and close unmount the form and reset customer fields and prepared details", async ({ page }) => {
    await seedCart(page);
    await page.goto("/shop");
    let dialog = await cartCheckout(page);
    await fillCustomer(dialog);
    await dialog.getByRole("button", { name: submitName, exact: true }).click();
    await dialog.getByText("View message", { exact: true }).click();
    await expect(dialog.getByLabel("Prepared message preview", { exact: true })).toBeVisible();
    await dialog.getByRole("button", { name: "Back to products", exact: true }).scrollIntoViewIfNeeded();
    await dialog.getByRole("button", { name: "Back to products", exact: true }).click();
    const cart = page.getByRole("dialog", { name: "Your cart", exact: true });
    await expect(cart).toBeVisible();
    await cart.getByRole("button", { name: "Place order on WhatsApp", exact: true }).click();
    dialog = page.getByRole("dialog", { name: "Confirm order", exact: true });
    await expectEmptyCustomer(dialog);
    await fillCustomer(dialog);
    await dialog.getByRole("button", { name: "Close order confirmation", exact: true }).click();
    await expect(dialog).not.toBeVisible();
    dialog = await cartCheckout(page);
    await expectEmptyCustomer(dialog);
    await expectNoStoredCustomer(page);
  });

  test("320x568 large cart keeps close and footer visible and supports backdrop and Escape", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    const largeCart = available.map((item) => ({ product: item, quantity: 1 }));
    await seedCart(page, largeCart);
    await page.goto("/shop");
    const cart = await openCart(page, largeCart.length);
    const close = cart.getByRole("button", { name: "Close cart", exact: true });
    const footer = cart.getByRole("button", { name: "Place order on WhatsApp", exact: true });
    await expect(close).toBeInViewport({ ratio: 1 });
    await expect(footer).toBeInViewport({ ratio: 1 });
    const lastItem = largeCart[largeCart.length - 1].product;
    await cart.getByRole("button", { name: `Remove ${lastItem.name} from cart`, exact: true }).scrollIntoViewIfNeeded();
    await expect(close).toBeInViewport({ ratio: 1 });
    await expect(footer).toBeInViewport({ ratio: 1 });
    await footer.click();
    const dialog = page.getByRole("dialog", { name: "Confirm order", exact: true });
    await fillCustomer(dialog);
    const submit = dialog.getByRole("button", { name: submitName, exact: true });
    await submit.scrollIntoViewIfNeeded();
    await expect(submit).toBeInViewport({ ratio: 1 });
    await expect(dialog.getByRole("button", { name: "Close order confirmation", exact: true })).toBeInViewport({ ratio: 1 });
    await submit.click();
    await dialog.getByText("View message", { exact: true }).click();
    await dialog.getByLabel("Prepared message preview", { exact: true }).scrollIntoViewIfNeeded();
    await expect(dialog.getByLabel("Prepared message preview", { exact: true })).toBeInViewport();
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    const reopened = await cartCheckout(page, largeCart.length);
    await expectEmptyCustomer(reopened);
    // The modal leaves a real backdrop gutter at this viewport, unlike its scrollable content.
    await expect(reopened).toBeInViewport();
    await page.mouse.click(2, 2);
    await expect(reopened).not.toBeVisible();
    await expectNoStoredCustomer(page);
  });

  test("rejects foreign customer phones before any WhatsApp handoff", async ({ page }) => {
    await seedCart(page);
    await page.goto("/shop");
    const dialog = await cartCheckout(page);
    await fillCustomer(dialog);
    await dialog.getByLabel("Phone number", { exact: true }).fill("+447911123456");
    await dialog.getByRole("button", { name: submitName, exact: true }).click();
    await expect(dialog.getByLabel("Phone number", { exact: true })).toHaveAttribute("aria-invalid", "true");
    await expect(dialog.getByText("Enter a Pakistani mobile number: 03XXXXXXXXX or +923XXXXXXXXX.", { exact: true })).toBeVisible();
    expect(await openedUrls(page)).toEqual([]);
    await expect(dialog.getByLabel("Prepared message preview", { exact: true })).toHaveCount(0);
  });

  test("out-of-stock products cannot start WhatsApp checkout", async ({ page }) => {
    const unavailable = products.find((item) => !item.inStock)!;
    await page.goto(`/product/${unavailable.slug}`);
    await expect(page.getByRole("heading", { name: unavailable.name, exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Out of stock", exact: true })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Buy now on WhatsApp", exact: true })).toHaveCount(0);
    await expect(page.getByRole("dialog", { name: "Confirm order", exact: true })).not.toBeVisible();
    expect(await openedUrls(page)).toEqual([]);
  });

  test("checkout page uses the reusable inline form for cart items, not a demo", async ({ page }) => {
    await seedCart(page);
    await page.goto("/checkout");
    const form = page.getByRole("region", { name: "Order details and delivery information", exact: true });
    await expect(form).toBeVisible();
    await expect(page.getByRole("dialog", { name: "Confirm order", exact: true })).not.toBeVisible();
    await form.locator("summary").filter({ hasText: "Review products" }).click();
    await expect(form.getByRole("list")).toContainText(product.name);
    await expect(form.getByRole("list")).toContainText(other.name);
    await fillCustomer(form);
    await form.getByRole("button", { name: submitName, exact: true }).click();
    await expect(form.getByLabel("Prepared message preview", { exact: true })).toHaveValue(/Name: Raven Mayer/);
    await expectNoStoredCustomer(page);
    await page.reload();
    await expectEmptyCustomer(form);
    await expect(page.getByRole("button", { name: "Open cart, 3 items", exact: true })).toBeVisible();
  });
});
