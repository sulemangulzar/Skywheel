import { expect, test, type Page } from "@playwright/test";

const productPath = "/product/yokohama-bluearth-es32-185-65-r15";
async function addToCart(page: Page) {
  await page.goto(productPath);
  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  await expect(page.getByRole("dialog", { name: /Your cart/ })).toBeVisible();
}

test("homepage has loaded imagery, navigation, and no horizontal overflow", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Good care.");
  await page.evaluate(() => document.fonts.ready);
  const hero = page.locator('img[src="/hero-porsche.jpg"]').first();
    await expect(hero).toBeVisible();
    await hero.evaluate((image) => (image as HTMLImageElement).decode());
    expect(await hero.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const productVisual = page.locator("#collections").getByRole("img", { name: /Yokohama BluEarth ES32/ });
  await expect(productVisual).toBeVisible();
  expect(await productVisual.evaluate((image) => {
    if (image instanceof HTMLImageElement) return image.complete && image.naturalWidth > 0;
    return image instanceof SVGSVGElement && image.getBBox().width > 0 && image.querySelectorAll("path").length > 0;
  })).toBeTruthy();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  expect(errors).toEqual([]);
  const featured = page.locator("section").filter({ has: page.getByRole("heading", { name: "Products", exact: true }) });
  await expect(featured.locator("article")).toHaveCount(4);
  const card = await featured.locator("article").first().boundingBox();
  expect(card).not.toBeNull();
  expect(card!.width).toBeLessThanOrEqual(252);
  expect(card!.height).toBeLessThanOrEqual(360);
  await page.evaluate(async () => {
    document.querySelectorAll("img").forEach((image) => { image.loading = "eager"; });
    await Promise.all(Array.from(document.images, (image) => image.decode().catch(() => undefined)));
    await Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined)));
  });
  await page.screenshot({ path: testInfo.outputPath("home.png"), fullPage: true });
});

test("size finder opens the matching catalogue", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Width", { exact: true }).selectOption("185");
  await page.getByLabel("Profile", { exact: true }).selectOption("65");
  await page.getByLabel("Rim", { exact: true }).selectOption("15");
  await page.getByRole("button", { name: "Find my tyres" }).click();
  await expect(page).toHaveURL(/shop\/tyres\?size=/);
  await expect(page.locator("main article")).toHaveCount(1);
  await expect(page.locator("main article")).toContainText("BluEarth ES32");
});

test("search, empty results, sorting, and pagination work", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.locator("main article")).toHaveCount(12);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator("main article")).toHaveCount(4);
  await page.getByLabel("Sort products").selectOption("price-low");
  await expect(page.locator("main article").first()).toContainText("Locking Wheel Nuts");
  await page.getByRole("searchbox", { name: "Search products by name, brand, or size" }).fill("no-such-product");
  await page.getByRole("button", { name: "Search products", exact: true }).click();
  await expect(page.getByRole("heading", { name: "No match. More possibilities." })).toBeVisible();
  await page.getByRole("button", { name: "Clear all filters", exact: true }).click();
  await expect(page.locator("main article")).toHaveCount(12);
});

test("shop cards stay compact on desktop and mobile", async ({ page }, testInfo) => {
  await page.goto("/shop");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("main article")).toHaveCount(12);
  const cards = await page.locator("main article").evaluateAll((elements) => elements.map((element) => ({ width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height })));
  for (const card of cards) {
    expect(card.width).toBeLessThanOrEqual(252);
    expect(card.height).toBeLessThanOrEqual(360);
  }
  await page.screenshot({ path: testInfo.outputPath("shop.png"), fullPage: true });
  await page.goto("/about");
  await page.locator("main img").evaluate((image) => (image as HTMLImageElement).decode());
  await page.screenshot({ path: testInfo.outputPath("about.png"), fullPage: true });
});

test("header search and escape dismissal work", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open product search" }).click();
  await expect(page.getByRole("dialog", { name: "Search products", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Search products", exact: true })).not.toBeVisible();
  await page.getByRole("button", { name: "Open product search" }).click();
  await page.getByRole("searchbox", { name: "Product name, brand or size" }).fill("Michelin");
  await page.getByRole("dialog").getByRole("button", { name: "Search products" }).click();
  await expect(page).toHaveURL(/q=Michelin/);
  await expect(page.locator("main article")).toHaveCount(1);
});

test("cart quantity, persistence, and removal work", async ({ page }) => {
  await addToCart(page);
  const dialog = page.getByRole("dialog", { name: /Your cart/ });
  await dialog.getByRole("button", { name: "Increase BluEarth ES32 quantity" }).click();
  await expect(dialog).toContainText("49,000");
  await dialog.getByRole("button", { name: "Close cart" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Open cart, 2 items" }).click();
  await expect(dialog).toContainText("49,000");
  await dialog.getByRole("button", { name: "Remove BluEarth ES32 from cart" }).click();
  await expect(dialog.getByRole("heading", { name: "Room for your next upgrade." })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
});

test("cart checkout validates and prepares a WhatsApp request without storing contact details", async ({ page }) => {
  await page.addInitScript(() => { window.open = () => null; });
  await addToCart(page);
  await page.getByRole("dialog").getByRole("button", { name: "Place order on WhatsApp" }).click();
  const confirmation = page.getByRole("dialog", { name: "Confirm order", exact: true });
  const submit = confirmation.getByRole("button", { name: /^(Prepare order details|Confirm order)$/ });
  await submit.click();
  await expect(confirmation.getByText("Enter your name (2–100 characters).", { exact: true })).toBeVisible();
  await confirmation.getByLabel("Name", { exact: true }).fill("Test Rider");
  await confirmation.getByLabel("Phone number", { exact: true }).fill("03000000000");
  await confirmation.getByLabel("Delivery address", { exact: true }).fill("123 Demo Street");
  await confirmation.getByLabel("City", { exact: true }).fill("Gujrat");
  await confirmation.getByLabel("Province / territory").selectOption("Punjab");
  await submit.click();
  await expect(confirmation.getByLabel("Prepared message preview")).toHaveValue(/Order Reference: SW-/);
  await expect(confirmation.getByLabel("Prepared message preview")).toHaveValue(/Total \(products only\): PKR 24,500/);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain("Test Rider");
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain("123 Demo Street");
  await confirmation.getByRole("button", { name: "Close order confirmation" }).click();
  await expect(page.getByRole("button", { name: "Open cart, 1 items" })).toBeVisible();
});

test("all footer destinations and unknown routes render correctly", async ({ page }) => {
  await page.goto("/");
  const links = await page.locator("footer a").evaluateAll((elements) => [...new Set(elements.map((element) => element.getAttribute("href")))].filter((href): href is string => !!href && href.startsWith("/") && !href.startsWith("//")));
  for (const href of links) {
    const response = await page.goto(href);
    expect(response?.status(), href).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }), href).toBeVisible();
    await expect(page.locator("#main-content"), `${href} page background`).toHaveCSS("background-color", "rgb(238, 242, 248)");
    const mainBackgrounds = ["rgba(0, 0, 0, 0)", "rgb(238, 242, 248)"];
    expect(mainBackgrounds, `${href} main background`).toContain(await page.locator("main").evaluate((element) => getComputedStyle(element).backgroundColor));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${href} overflow`).toBeTruthy();
  }
  const response = await page.goto("/shop/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: /Let’s get you back/ })).toBeVisible();
});

test("mobile menu and filter dialog are usable", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile navigation only");
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Tyres", exact: true }).click();
  await expect(page).toHaveURL(/shop\/tyres/);
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Find your setup" });
  await dialog.getByRole("checkbox", { name: /Michelin/ }).click();
  await expect(dialog.getByRole("checkbox", { name: /Michelin/ })).toBeChecked();
  await dialog.getByRole("button", { name: "Show 1 products" }).click();
  await expect(page.locator("main article")).toHaveCount(1);
  await expect(page.locator("main article")).toContainText("Primacy 4");
});

test("narrow phones and tablets have no horizontal overflow", async ({ page, isMobile }) => {
  test.skip(isMobile, "Viewport matrix runs once on desktop Chromium");
  for (const width of [320, 768, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/shop", productPath, "/services", "/contact"]) {
      await page.goto(route);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${route} at ${width}px`).toBeTruthy();
    }
  }
});

test("cart remains usable when browser storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Storage blocked", "QuotaExceededError"); };
  });
  await addToCart(page);
  await expect(page.getByRole("dialog", { name: /Your cart/ })).toContainText("24,500");
});

test("out-of-stock products cannot be added", async ({ page }) => {
  await page.goto("/product/yokohama-geolandar-g015-265-65-r17");
  await expect(page.getByRole("button", { name: "Out of stock", exact: true })).toBeDisabled();
});

test("contact form validates and prepares an unsent inquiry", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Prepare inquiry" }).click();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await page.getByLabel("Your name *").fill("Test Rider");
  await page.getByLabel("Email address (optional)").fill("rider@example.com");
  await page.getByLabel("Your message *").fill("Please help me understand the correct wheel fitment for my car.");
  await page.getByRole("button", { name: "Prepare inquiry" }).click();
  await expect(page.getByRole("heading", { name: "Review your inquiry." })).toBeVisible();
  await expect(page.getByLabel("Your prepared inquiry")).toHaveValue(/Hello SkyWheel Gujrat,/);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain("rider@example.com");
});

test("SkyWheel branding, business links, and services use supplied details", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("SkyWheel Gujrat — Car Care, Tyres & Power Solutions");
  await expect(page.locator("header").getByRole("link", { name: "SkyWheel Gujrat home" })).toBeVisible();
  await expect(page.locator("footer")).toHaveCSS("background-color", "rgb(11, 29, 81)");
  await expect(page.locator("footer").getByRole("link", { name: "053-3707340" })).toHaveAttribute("href", "tel:+92533707340");
  await expect(page.locator("footer").getByRole("link", { name: /OPF Colony, Gujrat/ })).toHaveAttribute("href", "https://maps.app.goo.gl/CKQkS9CtSzn4zNih6");
  await expect(page.locator("footer").getByRole("link", { name: "SkyWheel Gujrat on Instagram" })).toHaveAttribute("href", "https://www.instagram.com/skywheeelgujrat/");
  await page.goto("/services");
  for (const service of ["Car wash", "Oil change & filters", "Tyres", "Mechanic services", "Car batteries", "UPS", "Lithium batteries", "Inverters"]) {
    await expect(page.getByRole("heading", { name: service, exact: true })).toBeVisible();
  }
  await page.goto("/contact");
  await expect(page.getByRole("link", { name: "Get directions", exact: true })).toHaveAttribute("target", "_blank");
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
});
