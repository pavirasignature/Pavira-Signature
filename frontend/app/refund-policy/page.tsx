import type { Metadata } from "next";
import PolicyLayout from "@/components/layout/PolicyLayout";

export const metadata: Metadata = {
  title: "Return & Refund Policy | Pavira Signature",
  description:
    "Learn about our return, refund, cancellation, and replacement policies at Pavira Signature for handcrafted home decor products.",
  alternates: {
    canonical: "https://pavirasignature.in/refund-policy",
  },
  openGraph: {
    title: "Return & Refund Policy | Pavira Signature",
    description:
      "Learn about our return, refund, cancellation, and replacement policies at Pavira Signature for handcrafted home decor products.",
    url: "https://pavirasignature.in/refund-policy",
  },
};

const TOC = [
  { id: "return-window", label: "1. Return Window & Unboxing Proof" },
  { id: "damaged-wrong", label: "2. Damaged, Wrong, or Incomplete Items" },
  { id: "change-of-mind", label: "3. Handmade Variations & Change of Mind" },
  { id: "non-returnable", label: "4. Non-Returnable Items" },
  { id: "refund-timeline", label: "5. Refund Processing & Timelines" },
  { id: "exchange", label: "6. Replacements & Exchanges" },
  { id: "cancellation", label: "7. Order Cancellation Window" },
  { id: "custom-orders", label: "8. Custom Commissioned Orders" },
];

export default function RefundPolicyPage() {
  return (
    <PolicyLayout
      activePath="/refund-policy"
      eyebrow="Client Care & Protection"
      title="Return & Refund Policy"
      subtitle="Clear guidelines covering returns, transit damage replacements, order cancellations, and refund timelines for Pavira Signature décor pieces."
      toc={TOC}
    >
      <div className="space-y-4">
        <p>
          At <strong className="font-semibold text-[#0C3A2E]">Pavira Signature</strong>, every wall clock, layered mandala, and metallic artwork undergoes multi-point inspection before dispatch. If your order arrives damaged or does not match what you ordered, our studio team is here to assist promptly.
        </p>
        <p>
          Please review dimensions, finish notes, and product descriptions carefully before confirming your order.
        </p>
      </div>

      <section id="return-window" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-4">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">1. Return Window &amp; Requirements</h2>
        <p>
          Return or replacement requests must be raised within <strong className="font-semibold text-[#0C3A2E]">48 hours of delivery</strong> (or within our standard 14-day window for eligible sealed items in unused original condition). Returned pieces must remain unused, uninstalled, and undamaged in their original packaging with all mounting hardware, tags, and invoice included.
        </p>
        <div className="bg-[#F9F6F0] border-l-2 border-[#D4AF37] p-5">
          <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#0C3A2E] mb-1">
            Mandatory Unboxing Verification
          </p>
          <p className="text-sm text-[#1A1A1A]/85">
            To process any return or damage replacement, you must share a <strong>continuous, unedited unboxing video</strong> clearly showing the outer shipping label and packaging condition alongside photographs of the item.
          </p>
        </div>
        <p>
          To initiate a request, email{" "}
          <a href="mailto:care@pavirasignature.in" className="text-[#0C3A2E] font-medium underline underline-offset-4 hover:text-[#D4AF37]">
            care@pavirasignature.in
          </a>{" "}
          or message WhatsApp at <strong className="font-semibold text-[#1A1A1A]">+91 84878 16296</strong> with your order number and supporting media.
        </p>
      </section>

      <section id="damaged-wrong" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">2. Wrong, Damaged, or Incomplete Products</h2>
        <p>
          If you receive an incorrect design, transit-damaged item, wrong size sent by our studio, missing hardware, or manufacturing defect, contact us within <strong className="font-semibold text-[#0C3A2E]">48 hours of delivery</strong> for a complimentary replacement. Please include:
        </p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li>Your Pavira Signature Order Number</li>
          <li>Clear photographs of both the artwork and outer packaging</li>
          <li>Unedited unboxing video and a brief description of the issue</li>
        </ul>
      </section>

      <section id="change-of-mind" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">3. Handmade Variations &amp; Change of Mind</h2>
        <p>
          Because our collections involve hand-brushed metals, natural birch layers, and studio coatings, subtle variations in surface grain, patina, or tone are natural hallmarks of handcrafted artistry.
        </p>
        <p>
          Returns requested for &quot;change of mind&quot; or &quot;size mismatch&quot; are accepted only upon studio approval when the piece is completely unused, uninstalled, and sealed in original packaging. <strong className="font-semibold text-[#0C3A2E]">Reverse courier pickup charges in such cases are borne by the customer.</strong>
        </p>
      </section>

      <section id="non-returnable" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">4. Non-Returnable &amp; Non-Refundable Items</h2>
        <p>
          Except in verified cases of transit damage, manufacturing defect, or wrong item dispatched, the following are not eligible for return or refund:
        </p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li>Customized or personalized artworks</li>
          <li>Made-to-order wall clocks and metal wall art</li>
          <li>Canvas paintings commissioned to custom dimensions or finishes</li>
          <li>Special-size architectural orders and bulk B2B consignments</li>
          <li>Clearance or promotional sale items</li>
          <li>Products that have been mounted, installed, scratched, altered, or exposed to moisture/cleaners</li>
        </ul>
      </section>

      <section id="refund-timeline" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-4">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">5. Refund Policy &amp; Timelines</h2>
        <p>
          Once the returned consignment reaches our Ahmedabad studio and passes quality inspection, we will notify you of refund approval. Approved refunds are processed within <strong className="font-semibold text-[#0C3A2E]">5 to 7 working days</strong>:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#F9F6F0] border border-[#1A1A1A]/10 p-5">
            <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-[#0C3A2E] mb-2">
              Prepaid Orders
            </h3>
            <p className="text-sm">Credited automatically back to the original payment method used at checkout.</p>
          </div>
          <div className="bg-[#F9F6F0] border border-[#1A1A1A]/10 p-5">
            <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-[#0C3A2E] mb-2">
              Cash on Delivery (COD)
            </h3>
            <p className="text-sm">Transferred via bank NEFT/IMPS after verification of Bank Name, Account Holder Name, Account Number, IFSC Code, and Branch.</p>
          </div>
        </div>
        <p className="text-sm text-[#A85751] font-medium">
          Note: COD handling fees, gateway processing fees, and reverse courier fees (where applicable) are non-refundable.
        </p>
      </section>

      <section id="exchange" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">6. Replacement &amp; Exchange Policy</h2>
        <p>
          Verified damaged, defective, incorrect, or incomplete orders receive a direct replacement of the same piece at zero additional charge. Exchanges for a different size, color, or finish must be requested within <strong className="font-semibold text-[#0C3A2E]">48 hours of delivery</strong> with photos; price differences and return pickup fees may apply.
        </p>
      </section>

      <section id="cancellation" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">7. Cancellation Policy</h2>
        <p>
          Cancellations may be requested within <strong className="font-semibold text-[#0C3A2E]">4 hours</strong> of placing an order. Beyond 4 hours or once dispatched, orders enter fabrication/transit and cannot be cancelled. For approved cancellations, a deduction of <strong className="font-semibold text-[#0C3A2E]">up to 20% of the order value</strong> alongside payment gateway transaction charges (up to 3% on prepaid orders) may apply.
        </p>
      </section>

      <section id="custom-orders" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">8. Custom &amp; Bespoke Commissions</h2>
        <p>
          Custom-dimensioned and bespoke pieces are fabricated specifically to client specifications and are non-refundable, non-cancellable, and non-exchangeable—except where verified as damaged, defective, or incorrect within 24–48 hours of delivery with unboxing video and photo proof.
        </p>
      </section>
    </PolicyLayout>
  );
}
