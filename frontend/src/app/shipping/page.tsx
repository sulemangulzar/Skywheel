import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, type PolicySection } from "@/components/info-page";
import { business } from "@/lib/business";

export const metadata: Metadata = {
  title: "Shipping Information",
  description: `Shipping guidance for the ${business.name} storefront. Confirm any real collection or delivery arrangements directly with the team in Gujrat.`,
};

const sections: PolicySection[] = [
  {
    id: "preview-scope", title: "Where things stand",
    content: <><p>{business.name} is a real car-care and power-solutions business in {business.address}. Cart and single-product checkout prepare WhatsApp order requests for manual confirmation. Catalog data remains illustrative. No order is created automatically, inventory reserved, payment collected or courier booked. A local request reference or opening WhatsApp is not a confirmed order or shipment; you must press Send and the business must confirm pricing, stock and delivery. Until a verified WhatsApp number is configured, checkout offers only a local preview and call fallback, with no external WhatsApp link.</p><p>This page is general guidance, not the business’s confirmed delivery policy. Ask the team whether collection or delivery is available for your intended purchase. No coverage, carrier arrangement, charge or delivery schedule is promised here.</p></>,
  },
  {
    id: "coverage-addresses", title: "Coverage & delivery addresses",
    content: <><p>For an order request, the business must check serviceability against the delivery address, city and province before acceptance, asking for a postal code if needed. A Pakistan-wide storefront should not be read as a guarantee of delivery to every location; remote or restricted areas may require a different arrangement.</p><p>The request form collects name, phone, delivery address, city and province. Continuing to WhatsApp passes these and the product links, quantities, unit prices, total and local request reference in a URL to WhatsApp/Meta; see the privacy notice before sharing. Apartment, building and access details help avoid delivery problems. Use fictional details when testing the local preview.</p></>,
  },
  {
    id: "dispatch-estimates", title: "Estimated dispatch & transit",
    content: <><p>No dispatch or delivery estimate is confirmed for this preview. Before a live purchase, the order summary should show an estimated dispatch window based on verified stock, followed by a separate courier transit estimate for the destination.</p><ul><li><strong>Dispatch</strong> is the period needed to verify and prepare an order before handing it to a carrier.</li><li><strong>Transit</strong> begins after carrier collection. A created shipping label alone does not mean a parcel is moving.</li><li>Weekends, public holidays, severe weather, road closures and remote-area routing can affect either estimate.</li></ul><p>Any dates shown in the demo are illustrative, not guaranteed arrival dates. In a live service, significant delays and available options should be communicated rather than silently extending an estimate.</p></>,
  },
  {
    id: "delivery-charges", title: "Charges & shipment size",
    content: <><p>Tyres, alloy wheels and accessories differ in size and weight. A live delivery quote would need to account for the destination, quantity, packaging and any special handling. There is no confirmed flat rate or free-shipping threshold in this preview.</p><p>Product prices and any delivery charges are to be stated in Pakistani rupees (PKR). Taxes, installation charges, collection options and any remote-area surcharge must be disclosed before order confirmation. No payment is collected by the site; any purchase and delivery terms require manual agreement.</p></>,
  },
  {
    id: "tracking-changes", title: "Tracking, changes & missed delivery",
    content: <><p>A live dispatch notice should identify the carrier, shipment reference and tracking method where available. Larger orders may require more than one package; any split shipment and related charges should be explained beforehand. The preview does not generate carrier tracking references.</p><p>If an address needs correcting, contact the verified support channel as soon as possible. Changes after dispatch may not be possible. Redelivery, collection, cancellation and any proposed extra charge should be agreed transparently; none of these services is established by this template.</p><p>If a future parcel is overdue or marked delivered but cannot be located, retain the tracking details and contact support so the carrier can be asked to investigate. Do not pay an unexpected delivery fee through an unverified message or link.</p></>,
  },
  {
    id: "arrival-inspection", title: "Inspect before installation",
    content: <><p>Before fitting or using a delivered product, compare the item, quantity and specifications with the order. Check tyre size, load and speed ratings; for wheels, check the supplied part number and fitment specifications. Look for packaging damage, impact marks, cracks, bends or missing accessories.</p><ul><li>Photograph the packaging, shipping label and visible damage without exposing personal address details publicly.</li><li>Keep the original packaging and any supplied documents while an issue is assessed.</li><li>Do not mount, balance, modify or drive on an item that appears damaged, incorrect or unsafe.</li></ul><p>Report a concern promptly through a verified support channel. A clean delivery signature alone should not be treated as proof that concealed defects do not exist. See the <Link href="/returns">returns guidance</Link> for general inspection guidance, and confirm any actual return process directly with the team.</p></>,
  },
  {
    id: "before-launch", title: "What must be confirmed before launch",
    content: <><p>A final policy needs verified service areas, dispatch windows, transit ranges, delivery fees, tracking arrangements, failed-delivery procedures and a functioning customer-support contact. Any mandatory consumer rights remain subject to applicable law.</p><p>Call {business.name} on <a href={business.phoneHref}>{business.phone}</a> to discuss an actual purchase or delivery question. The <Link href="/contact">contact page</Link> provides directions and social links, plus a local inquiry brief you can copy and send yourself. The form cannot schedule or change a delivery.</p></>,
  },
];

export default function ShippingPage() {
  return <InfoPage category="Shipping" title="The journey to your door." introduction="Clear expectations matter as much as the right parts. Here’s the shipping framework—and what still needs to be confirmed." sections={sections} related={[{ href: "/returns", label: "Returns & inspection" }, { href: "/faq", label: "Frequently asked questions" }]} />;
}
