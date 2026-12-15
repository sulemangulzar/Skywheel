# SkyWheel Gujrat

A responsive automotive storefront built with **Next.js 16, React 19, TypeScript, Tailwind CSS 4, and Lucide**. A modern editorial layout adapted to the supplied SkyWheel Gujrat identity: navy, red, white and cool neutrals; a simplified vector treatment of the reference logo; self-hosted Manrope typography; local automotive photography; and custom SVG product illustrations. Brand colors are centralized as semantic Tailwind tokens in `src/app/globals.css`.

## Run locally

Requires Node.js 20.9+ (a current Node LTS release is recommended).

```sh
npm install
npm run dev
```

Open `http://localhost:3000`.

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

## Included

- Homepage with size/brand tyre finder, linked brand selection, collections, featured products, story, and buying guides.
- `/shop`, `/shop/tyres`, `/shop/wheels`, `/shop/accessories`: URL-backed search, brand and size filters, sorting, pagination, mobile filter drawer, and empty states.
- Sixteen `/product/[slug]` pages with specifications, illustration zoom, stock-aware quantity controls, cart actions, and related products.
- Persistent browser cart, cart drawer, `/cart`, and validated `/checkout` WhatsApp order request form.
- `/services` covers car wash, oil change and filters, tyres, mechanic services, car batteries, UPS, lithium batteries, and inverters.
- `/about`, `/contact`, `/faq`, `/shipping`, `/returns`, `/privacy`, `/terms`.
- Supplied business details: **OPF Colony, Gujrat · 053-3707340**, with call, directions, and social links.
- `/guides` and three complete tyre-sizing, wheel-fitment, and tyre-care articles.
- Custom 404, metadata, favicon, reduced-motion support, visible keyboard focus, and native accessible dialogs.

## Browser checks

```sh
npx playwright install chromium
npm run build
npm run test:e2e
```

Playwright starts and stops its own production server on port 3100. Tests cover desktop and mobile browsing, tyre finder, filtering, search, pagination, cart persistence and blocked-storage fallback, stock controls, checkout validation, local inquiry preparation, business links, footer routes, 404 handling, and overflow at narrow-phone/tablet widths. Screenshots and failure traces go to the ignored `test-results/` directory.

## WhatsApp order requests — manual confirmation required

SkyWheel Gujrat is a real business. The catalog remains illustrative; this is not an automated commerce backend. Cart and single-product ordering use **free WhatsApp click-to-chat**, not the WhatsApp Business API or automated messaging. No payment is collected and no order is created automatically or stored in an orders database.

- Checkout collects **name, Pakistani mobile number, delivery address, city and province** and prepares a local request reference, product links, quantities, unit prices and total. Customer numbers must use a complete Pakistani mobile format (`03XXXXXXXXX`, `+923XXXXXXXXX`, or the equivalent `92` / `0092` form); foreign numbers and incorrect lengths are rejected.
- Continuing opens a `wa.me` link to the supplied WhatsApp destination **923186807809**. Customers must press **Send in WhatsApp**. The business must manually confirm pricing, stock and delivery. Opening WhatsApp is not proof of sending and does not automatically clear the cart; a request reference is not a confirmed stored order.
- The public destination is configured in `src/lib/business.ts`; confirm the account belongs to the business before deployment. The landline **053-3707340** remains the separate call destination.
- Product prices, specifications, stock and previous prices in `src/lib/products.ts` are sample data. Illustrations are not manufacturer product photos. Verify catalog details before accepting purchases.
- The cart retains only product IDs and quantities in `localStorage` under `skywheel-cart-v1`, with an in-memory fallback if storage fails. Quantities are capped at 20 per product.
- Checkout form data stays in local page memory, not localStorage or a server database. Continuing to WhatsApp passes name, phone, address, city, province and order details in the URL to WhatsApp/Meta’s app or web service. Data may appear in browser history and is subject to that provider’s practices, not ours. Browser autofill/session restoration is separate. Copying to the clipboard requires an explicit click.
- The **contact inquiry form is separate**: it prepares a local brief, does not submit it, and copies only on explicit request (with manual-copy fallback). Opening its social links does not attach the brief; users paste and send it themselves. It does not book a service.
- No shipping rates, delivery coverage, warranties or opening hours are promised. Confirm actual purchase, delivery and return terms with the business. No credentials, analytics, payment provider or external runtime image/font requests are required.

### Public WhatsApp configuration

`business.whatsappNumber` in `src/lib/business.ts` is the literal public destination **`923186807809`**, using the corrected supplied local number `3186807809` with Pakistan’s `92` country code. `NEXT_PUBLIC_WHATSAPP_NUMBER` no longer controls the destination; stale environment values do not override this configuration. No local environment-file change is needed.

This number is browser-visible, **not a secret**. Change the public configuration in `src/lib/business.ts` when the business changes its destination, then rebuild and redeploy production with `npm run build`. The supplied **053-3707340** remains a landline for calls (`tel:+92533707340`), not the WhatsApp recipient.

Tests import `business` for their expected recipient and assert the exact corrected destination. Playwright stubs WhatsApp handoffs so no messages are sent. Confirm account ownership before deployment; a configured destination is not proof of a valid WhatsApp account. The click-to-chat flow needs no API key, messaging subscription, payment service or order database.

### Validate

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

Before deployment, verify the configured destination, request text and privacy disclosures, replace illustrative catalog data, and review actual business policies. Configure the real production metadata origin and sitemap when known. An automated checkout backend is not required for this manual request workflow.

## Project map

- `src/app/` — App Router pages, metadata, global styles.
- `src/components/` — Header/footer, logo, cart, finder, catalog, product visuals/cards, shared policy layout.
- `src/lib/business.ts` — Business name, phone, address, external links, and service groups.
- `src/lib/products.ts` — Typed illustrative catalog data.
- `src/lib/guides.ts` — Original buying-guide content.
- `public/` — Self-hosted images, fonts, and font license.
- `src/lib/whatsapp.ts` — Customer validation, order message formatting, and safe click-to-chat URLs.
- `src/components/order-confirmation.tsx` — Shared cart/single-product confirmation form.
- `tests/storefront.spec.ts` — Storefront browser coverage.
- `tests/whatsapp.spec.ts` — Message-builder checks and WhatsApp checkout browser tests; all handoffs are stubbed so tests send no messages.

## Asset credits

- Automotive photography sourced from Unsplash: [road/car photo](https://images.unsplash.com/photo-1503376780353-7e6692767b70) and [driving photo](https://images.unsplash.com/photo-1449965408869-eaa3f722e40d). These are editorial mood images, not product representations or endorsements. Source URLs are retained here for replacement and attribution review.
- Manrope by Mikhail Sharanda and contributors, distributed under the SIL Open Font License. See `public/manrope-OFL.txt`.
- Product illustrations are custom SVG assets. The SkyWheel wordmark is a simplified vector rendition based on the user-provided logo reference; replace it with the original master artwork if exact reproduction is required. Third-party brand names identify illustrative catalog entries; no dealership or endorsement relationship is implied.
