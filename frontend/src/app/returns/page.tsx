import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, type PolicySection } from "@/components/info-page";
import { business } from "@/lib/business";

export const metadata: Metadata = {
  title: "Returns & Fitment Guidance",
  description: `Returns and fitment guidance for the ${business.name} storefront. Confirm actual return and warranty terms directly before purchasing.`,
};

const sections: PolicySection[] = [
  {
    id: "preview-scope", title: "A framework, not a live returns service",
    content: <><p>{business.name} is a real business in {business.address}; this storefront prepares manually confirmed WhatsApp order requests using illustrative catalog data. It is not the business’s confirmed returns policy. The site does not create orders automatically, collect payment, accept physical returns, issue return authorisations or process refunds. A local request reference is not a confirmed stored order. Opening WhatsApp is not proof of sending; customers must press Send and the business must confirm pricing, stock and delivery. Until a verified number is configured, checkout offers a local preview and call fallback without an external WhatsApp link. The business location should not be treated as an authorised return address without contacting the team.</p><p>Confirm return eligibility, any request window, costs and warranty terms directly with the team before a real purchase. The guidance below does not establish a return period or promise approval. Any rights that apply under consumer law remain independent of a change-of-mind policy.</p></>,
  },
  {
    id: "check-fitment", title: "Check fitment before fitting",
    content: <><p>Verify the product specification before opening installation materials or arranging fitting. Use the vehicle manufacturer’s guidance and a qualified fitter; a product title, image or vehicle-model match alone is not enough.</p><ul><li><strong>Tyres:</strong> check size, load index, speed rating, construction and any vehicle-specific requirements.</li><li><strong>Alloy wheels:</strong> check diameter, width, bolt pattern, offset, centre bore, load rating and brake clearance.</li><li><strong>Accessories:</strong> confirm dimensions, connections, mounting points and vehicle compatibility where relevant.</li></ul><p>If anything is unclear or inconsistent with the order, stop before mounting, balancing or modifying the item. Do not test compatibility by driving on a questionable part.</p></>,
  },
  {
    id: "unused-condition", title: "Condition & eligibility", 
    content: <><p>Installation or use can affect an item’s condition and any change-of-mind eligibility. Keep packaging, labels and supplied accessories while checking compatibility. Ask the team which terms apply to your actual purchase; no unused-item return entitlement or exclusion is created by this page.</p><ul><li>Tyres should not have been mounted, driven on, repaired or treated with products that alter their condition.</li><li>Wheels should not have tyre-mounting marks, balancing weights, bolt-seat marks, road wear, refinishing or other installation damage.</li><li>Accessories should retain all components and should not have been installed, wired, cut, bonded or altered.</li></ul><p>These condition checks do not automatically disqualify a claim about an incorrect, damaged or defective product, and they do not replace applicable legal rights.</p></>,
  },
  {
    id: "damage-defects", title: "Incorrect, damaged or defective items",
    content: <><p>Inspect deliveries before installation. If an item is wrong, incomplete, visibly damaged or suspected to be unsafe, stop using it and keep the packaging. Record the product markings and take clear photos of the issue and parcel condition.</p><p>A future assessment should distinguish damage in transit, supply errors, manufacturing defects, normal wear and installation-related damage. A qualified inspection may be needed for safety-critical parts. Do not attempt a repair or dispose of the item before receiving verified guidance.</p><p>Manufacturer warranties, if offered, would have their own verified terms and would not replace any applicable consumer remedy. The site does not promise a warranty, replacement or automatic refund.</p></>,
  },
  {
    id: "request-process", title: "Discussing a return", 
    content: <><ol className="list-decimal space-y-3 pl-5"><li>Contact the verified support channel with the business-confirmed purchase reference (a local request reference alone is not a confirmed order), item, reason for the request and relevant photos. Do not include card numbers, passwords or identity documents.</li><li>Wait for an eligibility review and written instructions, including the correct return address and any authorisation reference.</li><li>Agree who arranges and pays for transport before shipping. Use suitable protective packaging and retain collection or tracking evidence.</li><li>Allow the item to be inspected against the request. The outcome, reason and any available next step should be provided clearly.</li></ol><p>For a real purchase, call <a href={business.phoneHref}>{business.phone}</a> to ask the team which process applies. Do not send goods without confirmed instructions. The <Link href="/contact">inquiry form</Link> prepares a local brief to copy and send yourself; it does not create a return case.</p></>,
  },
  {
    id: "costs-refunds", title: "Costs, refunds & exchanges",
    content: <><p>Responsibility for return shipping depends on the reason for the return, the final policy and applicable law. Original delivery charges, collection fees and any legally permitted deductions must be explained before a return is arranged; no handling fee or restocking rate is established here.</p><p>Where a refund is approved in a future live service, the amount, method and expected processing time should be confirmed in writing. Payment-provider processing may take additional time. Exchange availability would depend on verified stock, with any price difference clearly agreed.</p><p>The site collects no payment to reverse. Never pay a “refund release” fee or disclose a PIN, password or one-time banking code to obtain a refund.</p></>,
  },
  {
    id: "cancellations-exclusions", title: "Cancellations & special-order items",
    content: <><p>A live cancellation request should be made promptly, before preparation or dispatch where possible. If an order is already in transit, the final returns process may apply instead. A cancellation is not confirmed simply because a message has been drafted or sent.</p><p>Any restrictions for made-to-order, personalised, specially sourced or sealed products must be disclosed before purchase and be consistent with applicable law. This template does not declare any product non-returnable or establish a blanket exception for discounted goods.</p></>,
  },
];

export default function ReturnsPage() {
  return <InfoPage category="Returns" title="The right fit. A clear next step." introduction="Start with the specification. Inspect before installation. If something isn’t right, a clear process should follow." sections={sections} related={[{ href: "/shipping", label: "Shipping & delivery" }, { href: "/contact", label: "Prepare an inquiry" }]} />;
}
