import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, type PolicySection } from "@/components/info-page";
import { business } from "@/lib/business";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description: `How the ${business.name} storefront handles browser storage, WhatsApp order request details, local inquiry briefs, clipboard use and external links.`,
};

const sections: PolicySection[] = [
  {
    id: "scope", title: "About this notice",
    content: <><p>{business.name} is a real business in {business.address}. This notice describes the storefront’s WhatsApp order requests and separate local inquiry form, not every data-handling activity of the business. The legal operator, designated privacy contact, hosting arrangements and any additional processing must be verified before expanding the service.</p><p>Catalog data remains illustrative. WhatsApp checkout prepares a request for manual confirmation, not an automatically created order, and collects no payment. Use fictional details when testing; never include payment credentials or identity documents.</p></>,
  },
  {
    id: "cart-storage", title: "Your cart stays in your browser",
    content: <><p>The cart uses local storage in your browser to retain only product IDs and quantities on the same device. This is browser storage, not a confirmed order or a customer account, and it is not intended to synchronise across devices.</p><p>Local storage can remain after a tab closes until you remove the data or your browser clears it. You can remove cart items through the interface or clear this site’s data in your browser settings. Clearing site data may also reset other saved preferences. Private browsing, blocked storage or a shared device can affect persistence and privacy.</p><p>The cart should not contain payment credentials or identity documents. Anyone using the same browser profile may be able to see saved selections.</p></>,
  },
  {
    id: "demo-checkout", title: "WhatsApp order request fields",
    content: <><p>Checkout collects your name, phone, delivery address, city and province in local page memory, not localStorage or a server database. It generates a local request reference and a summary with product links, quantities, unit prices and total. Leaving or reloading the page clears these fields, although browser autofill or session restoration may retain information separately.</p><p>When you choose to continue to WhatsApp, your name, phone, address, city, province and order data pass in a wa.me URL to WhatsApp/Meta’s app or web service. They may appear in browser history and are subject to that provider’s privacy practices, not ours. You must press Send in WhatsApp; opening it does not prove the message was sent and does not automatically clear the cart. A request reference is not a confirmed, stored order. The business must confirm pricing, stock and delivery; no order is created automatically or payment collected. Until a verified number is configured, only a local request preview and call fallback are available, with no external WhatsApp link. Clipboard copying happens only after an explicit click.</p></>,
  },
  {
    id: "contact-drafts", title: "Local inquiry briefs & copying",
    content: <><p>The contact inquiry form is separate from WhatsApp checkout. It uses your name, optional email address, selected topic, optional vehicle or equipment details and message to prepare an inquiry brief. These fields are held in the current page’s memory, not saved to local storage or submitted by the form to a server. Leaving or reloading the page resets the form, although browser autofill or session-restoration features may retain information separately.</p><p>Choosing Copy inquiry writes the brief to your device’s clipboard when permitted. If automatic copying is unavailable, you can select the text and copy it manually. Clipboard contents may remain after you leave this page and may be accessible to your device’s clipboard history or sync features.</p><p>Opening a social link does not attach or send the brief. You choose whether to paste and send it through a separate service, whose privacy rules then apply. The form does not email the business, create a support ticket or make a booking. Avoid including financial information, account credentials or identity documents.</p></>,
  },
  {
    id: "analytics-logs", title: "Cookies, analytics & technical requests",
    content: <><p>No analytics, advertising trackers or behavioural profiling are intentionally used on this storefront. Local storage for the cart is separate from cookies; the absence of analytics does not mean that loading a website creates no technical data.</p><p>Your browser must make requests to the site’s hosting infrastructure. A hosting or security provider may process an IP address, request time, requested URL, browser information and diagnostic logs for delivery and security. The provider, retention periods and any platform cookies need to be audited and disclosed before launch; this template cannot establish their exact practices.</p><p>If analytics, marketing tools or non-essential cookies are introduced later, the notice and any required consent controls must be updated before those tools are activated.</p></>,
  },
  {
    id: "external-services", title: "Local assets, attribution & external links",
    content: <><p>Editorial photographs and fonts are self-hosted with this site, and product illustrations are inline SVG. No external images or fonts are currently loaded from third-party providers when you view a page. Source credits, including Unsplash attribution for editorial photography, acknowledge where assets originated; they do not mean your browser contacts that source on page load.</p><p>The Maps, Instagram, Facebook and TikTok links open external services, which may use their own cookies and collect information independently. A phone link opens your device’s calling application. No map is embedded in the contact page and no inquiry text is attached to these links. WhatsApp order requests use click-to-chat links, not an automated messaging API. There is no payment or courier integration.</p><p>Third-party services may process information outside Pakistan. Providers, safeguards and any legally required transfer information must be verified before a live service is launched.</p></>,
  },
  {
    id: "retention-security", title: "Retention, sharing & security",
    content: <><p>Cart data remains in browser storage until removed; checkout fields stay in local page memory until the page is left or reloaded; continuing to WhatsApp shares personal and order data through its URL with WhatsApp/Meta. The inquiry brief lives in page memory until the page is left or reloaded. A copied brief may remain on your clipboard; messages you send through a social platform are subject to that platform’s settings and practices. Hosting-provider retention is separate and is not confirmed here.</p><p>The storefront is not designed to sell personal information or build advertising profiles. It has no server order or customer-message database. WhatsApp/Meta and messages received by the business are separate from local page storage. Any future sharing for order fulfillment, fraud prevention, legal obligations or customer support must be documented with the relevant providers and purposes before collection begins.</p><p>No internet service or device storage can be guaranteed completely secure. Use a trusted device, avoid sensitive submissions and clear browser data when using a shared computer.</p></>,
  },
  {
    id: "choices-rights", title: "Your choices & privacy questions",
    content: <><p>You can browse without completing the contact form or WhatsApp request form, clear this site’s browser storage, and choose not to copy an inquiry or follow an external link. Blocking browser storage may prevent cart persistence from working.</p><p>Depending on applicable law and the type of processing, you may have rights to request access, correction, deletion or other controls over personal information. A functioning, verified privacy contact and identity-verification process must be provided before launch. This template does not limit any statutory right.</p><p>For a privacy question, call <a href={business.phoneHref}>{business.phone}</a> and ask the team how to direct your request. The <Link href="/contact">contact page</Link> can help compose a brief, but it does not submit a request. Browser-stored cart data can be removed directly using your browser’s site-data controls.</p></>,
  },
  {
    id: "updates", title: "Service updates",
    content: <><p>The operator must publish its identity and contact details, confirm data flows and service providers, specify retention periods and applicable legal grounds, and put any required consent or rights-request processes in place. An effective date and material changes should then be clearly communicated.</p><p>If accounts, payment checkout, newsletters, analytics or customer-support systems are added, this notice must be revised to describe their actual behaviour. This notice is not a substitute for reviewing the deployed service.</p></>,
  },
];

export default function PrivacyPage() {
  return <InfoPage category="Privacy" title="Your data. In plain language." introduction="What stays on your device, how local inquiry briefs and copying work, and what changes when you use an external service." sections={sections} related={[{ href: "/terms", label: "Terms of use" }, { href: "/contact", label: "Contact the team" }]} />;
}
