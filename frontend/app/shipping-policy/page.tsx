import type { Metadata } from "next";
import PolicyLayout from "@/components/layout/PolicyLayout";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy | Pavira Signature",
  description:
    "Information about domestic and international shipping methods, timelines, and reinforced packaging for Pavira Signature orders.",
  alternates: {
    canonical: "https://pavirasignature.in/shipping-policy",
  },
  openGraph: {
    title: "Shipping & Delivery Policy | Pavira Signature",
    description:
      "Information about domestic and international shipping methods, timelines, and reinforced packaging for Pavira Signature orders.",
    url: "https://pavirasignature.in/shipping-policy",
  },
};

const TOC = [
  { id: "shipping-rates", label: "1. Shipping Rates Across India" },
  { id: "order-processing", label: "2. Order Processing & Dispatch" },
  { id: "courier-partners", label: "3. Insured Courier Partners" },
  { id: "delivery-timeline", label: "4. Delivery Timelines & Tracking" },
  { id: "custom-bulk", label: "5. Customized & Bulk Consignments" },
];

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      activePath="/shipping-policy"
      eyebrow="Logistics & Crated Transit"
      title="Shipping Policy"
      subtitle="How every Pavira Signature artwork is reinforced, crated, insured, and delivered from our Ahmedabad workshop to homes and projects across India."
      toc={TOC}
    >
      <div className="space-y-4">
        <p>
          At <strong className="font-semibold text-[#0C3A2E]">Pavira Signature</strong>, our priority is ensuring every sculptural wall clock, metal wall piece, and layered artwork reaches you safely and on schedule. All shipments leave our Ahmedabad workshop in shock-absorbing reinforced protective packaging.
        </p>
      </div>

      <section id="shipping-rates" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-4">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">1. Shipping Rates Across India</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#F9F6F0] border border-[#1A1A1A]/10 p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#0C3A2E] font-semibold mb-1">
              Orders ₹999 &amp; Above
            </p>
            <p className="text-2xl font-brand text-[#1A1A1A] mb-1">Complimentary (₹0)</p>
            <p className="text-xs text-muted-foreground">Free insured shipping across India on eligible prepaid and COD orders.</p>
          </div>
          <div className="bg-[#F9F6F0] border border-[#1A1A1A]/10 p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#0C3A2E] font-semibold mb-1">
              Orders Below ₹999
            </p>
            <p className="text-2xl font-brand text-[#1A1A1A] mb-1">Flat ₹99</p>
            <p className="text-xs text-muted-foreground">Covers protective packaging and tracked pan-India delivery.</p>
          </div>
        </div>
      </section>

      <section id="order-processing" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">2. Order Processing &amp; Dispatch</h2>
        <p>
          Dispatch lead time depends on product type, dimensions, finish curing, and order volume:
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            Ready-to-ship catalog pieces (<strong className="font-medium text-[#1A1A1A]">wall clocks, wall arts, canvas paintings, and designer accents</strong>) are typically dispatched within <strong className="font-semibold text-[#0C3A2E]">1 to 2 working days</strong> after confirmation.
          </li>
          <li>
            Large-format commissions, customized dimensions, multi-layer artworks, or bulk orders require dedicated studio finishing; your estimated dispatch schedule will be communicated upon order confirmation.
          </li>
          <li>
            Studio dispatch operates <strong className="font-medium text-[#1A1A1A]">Monday through Saturday</strong>, excluding Sundays and gazetted public holidays.
          </li>
        </ul>
      </section>

      <section id="courier-partners" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">3. Insured Courier Partners</h2>
        <p>
          We partner with reputed surface and air logistics networks across India. For remote pin codes outside primary courier coverage, dispatch may be routed via trusted regional partners or India Post / Speed Post to ensure dependable last-mile delivery.
        </p>
      </section>

      <section id="delivery-timeline" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">4. Delivery Timelines &amp; Tracking</h2>
        <p>
          Across most serviceable Indian pin codes, delivery is completed within <strong className="font-semibold text-[#0C3A2E]">5 to 8 working days after dispatch</strong> (7–10 business days total from order placement).
        </p>
        <p>
          Oversized wooden crated shipments, remote destinations, seasonal weather disruptions, regional holidays, or carrier delays may occasionally extend transit times. Tracking details are sent automatically via email, SMS, or WhatsApp once your parcel leaves our studio.
        </p>
      </section>

      <section id="custom-bulk" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">5. Customized &amp; Bulk Consignments</h2>
        <p>
          For custom dimensions, architectural niches, hospitality orders, or international shipments, please contact our studio prior to ordering via{" "}
          <a href="mailto:care@pavirasignature.in" className="text-[#0C3A2E] font-medium underline underline-offset-4 hover:text-[#D4AF37]">
            care@pavirasignature.in
          </a>{" "}
          or WhatsApp <strong className="font-semibold text-[#1A1A1A]">+91 84878 16296</strong> so we can confirm crating schedule and freight timelines upfront.
        </p>
      </section>
    </PolicyLayout>
  );
}
