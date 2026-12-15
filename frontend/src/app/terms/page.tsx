import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, type PolicySection } from "@/components/info-page";
import { business } from "@/lib/business";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `Terms for using the ${business.name} storefront: illustrative listings, manually confirmed WhatsApp requests, local inquiry briefs and direct business contact.`,
};

const sections: PolicySection[] = [
  {
    id: "preview-status", title: "The status of this storefront",
    content: <><p>{business.name} is a real business in {business.address}, offering car care, batteries and power solutions. Its catalog remains illustrative. Cart and single-product checkout prepare free WhatsApp click-to-chat order requests for manual confirmation, not automatically accepted orders. This page does not establish terms for an actual purchase or service.</p><p>The site does not accept payment, enter into a sales contract, reserve inventory or arrange fulfillment automatically. Checkout collects name, phone, delivery address, city and province, and generates a local request reference with product links, quantities, unit prices and total. A preview or request reference is not a confirmed stored order. When configured, continuing opens WhatsApp; you must press Send there and the business must confirm pricing, stock and delivery. Opening WhatsApp is not proof of sending and does not automatically clear the cart.</p><p>The supplied business location and contact channels are real. WhatsApp checkout is not live until a verified WhatsApp number is configured; until then, a local preview and call fallback remain available without an external WhatsApp link. The operating legal entity, effective date and reviewed online sales terms must be established before online transactions are enabled. Confirm actual purchase or service terms directly with the team.</p></>,
  },
  {
    id: "product-information", title: "Product information & availability",
    content: <><p>Listings, specifications, prices, availability labels and product imagery in the catalog are illustrative until verified. Editorial photographs may show vehicles or configurations unrelated to a specific product. An image is not evidence of compatibility, included accessories or a supplied set quantity.</p><p>Before any live sale, product identity, size, condition, quantity, origin information where required, stock and any warranty must be accurately stated. Any brand names or trademarks belong to their respective owners; their appearance does not by itself establish an authorised dealership, endorsement or partnership.</p></>,
  },
  {
    id: "pricing-payments", title: "PKR pricing, orders & payments",
    content: <><p>Displayed prices use Pakistani rupees (PKR). Check whether a listing describes a single tyre, a single wheel, an accessory or a set. Preview prices are not binding offers and do not establish that tax, delivery, fitting, valves or other extras are included.</p><p>Before accepting a request, the business must disclose the complete total and applicable charges, the accepted payment method and the point at which an order becomes binding. Stock or pricing errors must be resolved transparently before acceptance, or handled under the final terms and applicable law if discovered later.</p><p>No payment is collected here. Do not transfer funds based on a local request reference, send card details through the contact form, or respond to an unverified payment request. No cash-on-delivery, instalment or finance arrangement is promised by this site.</p></>,
  },
  {
    id: "fitment-safety", title: "Fitment & safe installation",
    content: <><p>General descriptions and fitment guidance are not a substitute for checking your vehicle manufacturer’s specifications and consulting a qualified installer. Tyre dimensions, load and speed ratings, wheel dimensions, bolt pattern, offset, centre bore and clearances all matter.</p><p>Inspect goods before fitting. Safety-critical parts should be installed, balanced, torqued and checked by a qualified professional using appropriate equipment and specifications. Do not drive on a damaged, unsuitable or improperly fitted component.</p><p>This guidance does not transfer responsibility for inaccurate product descriptions or defective goods to a customer, and does not remove any rights or responsibilities imposed by applicable law.</p></>,
  },
  {
    id: "delivery-returns", title: "Delivery, returns & warranties",
    content: <><p>The <Link href="/shipping">shipping</Link> and <Link href="/returns">returns</Link> pages offer guidance, not confirmed delivery or return commitments. Coverage, fees, dispatch estimates, return windows, inspection timelines and refund procedures must be confirmed before orders are accepted.</p><p>No warranty coverage or duration is established by this site. A future product-specific manufacturer or supplier warranty must identify its provider, coverage, exclusions and claim procedure. Any such warranty is separate from mandatory legal remedies.</p><p>Do not ship products to an assumed return address. No physical return, fitting appointment or delivery arrangement can be created by this site contact form.</p></>,
  },
  {
    id: "responsible-use", title: "Responsible use & site content",
    content: <><p>The storefront supports browsing illustrative products and preparing manually confirmed WhatsApp order requests. Do not use it to distribute harmful content, attempt unauthorised access, disrupt other users, impersonate someone or submit information you do not have permission to share.</p><p>Site design, written content, photographs, logos and product materials may be protected by copyright, trademark or other rights belonging to their respective owners. Access to the site does not grant a licence to republish or commercially exploit those materials beyond applicable permissions or law.</p><p>Third-party images and external websites remain subject to their own terms. Before launch, the operator must verify the permissions needed for all commercial assets and descriptions.</p></>,
  },
  {
    id: "privacy-links", title: "Privacy, messages & external services",
    content: <><p>The <Link href="/privacy">privacy notice</Link> explains browser-local cart storage, temporary checkout fields shared in a URL with WhatsApp/Meta only when you continue, separate local inquiry briefs, clipboard use and external links. No analytics are intentionally used on this site. A prepared inquiry brief is not a submitted support ticket, order instruction or return authorisation.</p><p>Call <a href={business.phoneHref}>{business.phone}</a> or use the supplied social links on the <Link href="/contact">contact page</Link> to reach {business.name}. The inquiry form only prepares text locally: you must copy and send it yourself, or refer to it when calling. Opening a social link does not attach the inquiry. External services have their own terms and privacy practices.</p></>,
  },
  {
    id: "limitations-rights", title: "Availability & legal rights",
    content: <><p>The site may change or be unavailable, and its content should not be relied on as a confirmed commercial offer. This template does not promise uninterrupted availability, error-free information or suitability of a particular part for a vehicle.</p><p>No blanket exclusion of liability, waiver of consumer rights, mandatory arbitration requirement or exclusive court jurisdiction is created by this page. Any final limitations must be lawful, fair and appropriate to the verified business and the laws that apply.</p><p>The intended market is Pakistan, but the applicable legal framework and dispute-resolution process must be reviewed and stated accurately before launch. Nothing on this page is intended to restrict a right that cannot lawfully be excluded.</p></>,
  },
  {
    id: "launch-updates", title: "Final terms & future updates",
    content: <><p>Before this website accepts online transactions, complete, reviewed terms must identify the legal operator, contact details, effective date, order-acceptance rules and confirmed online sales policies. Customers should be able to review those terms before purchasing and retain the version relevant to their order.</p><p>Material changes to a live service should be explained clearly. Requests remain subject to manual business confirmation; no automated messaging API, payment processing or order database is used. For general guidance, visit the <Link href="/faq">frequently asked questions</Link>.</p></>,
  },
];

export default function TermsPage() {
  return <InfoPage category="Terms" title="The details behind the drive." introduction="A straightforward framework for using the storefront, understanding its limits, and contacting the real business behind it." sections={sections} related={[{ href: "/privacy", label: "Privacy notice" }, { href: "/faq", label: "Frequently asked questions" }]} />;
}
