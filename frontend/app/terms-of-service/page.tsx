import type { Metadata } from "next";
import PolicyLayout from "@/components/layout/PolicyLayout";

export const metadata: Metadata = {
  title: "Terms of Service | Pavira Signature",
  description:
    "Terms of Service and conditions for purchasing handcrafted luxury home decor products from Pavira Signature.",
  alternates: {
    canonical: "https://pavirasignature.in/terms-of-service",
  },
  openGraph: {
    title: "Terms of Service | Pavira Signature",
    description:
      "Terms of Service and conditions for purchasing handcrafted luxury home decor products from Pavira Signature.",
    url: "https://pavirasignature.in/terms-of-service",
  },
};

const TOC = [
  { id: "store-terms", label: "Section 1 – Online Store Terms" },
  { id: "general-conditions", label: "Section 2–4 – Conditions, Accuracy & Pricing" },
  { id: "products-billing", label: "Section 5–6 – Products & Order Accuracy" },
  { id: "third-party-tools", label: "Section 7–9 – Third Parties, Feedback & Privacy" },
  { id: "errors-prohibited", label: "Section 10–11 – Errors & Prohibited Uses" },
  { id: "installation-disclaimer", label: "Section 12 – Liability & Wall Installation" },
  { id: "legal-governance", label: "Section 13–17 – Indemnification & Governing Law" },
  { id: "changes-contact", label: "Section 18–19 – Updates & Contact" },
];

export default function TermsOfServicePage() {
  return (
    <PolicyLayout
      activePath="/terms-of-service"
      eyebrow="Legal Terms & Conditions"
      title="Terms of Service"
      subtitle="Terms governing access to pavirasignature.in, product commissions, installation responsibility, and purchases from Pavira Signature (Punit Creation)."
      toc={TOC}
    >
      <div className="space-y-4">
        <p>
          This website is operated by <strong className="font-semibold text-[#0C3A2E]">Pavira Signature</strong> (a brand by Punit Creation). Throughout the site, the terms &quot;we&quot;, &quot;us&quot;, and &quot;our&quot; refer to Pavira Signature. Pavira Signature offers this website, including all information, tools, products, and services available from this site to you conditioned upon your acceptance of all terms, conditions, policies, and notices stated here.
        </p>
        <p>
          By visiting our website or purchasing from us, you engage in our Service and agree to be bound by these Terms of Service (&quot;Terms&quot;), together with our Privacy, Shipping, and Return Policies referenced herein.
        </p>
      </div>

      <section id="store-terms" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">Section 1 — Online Store Terms</h2>
        <p>
          By agreeing to these Terms of Service, you confirm that you have reached the legal age of majority in your jurisdiction. You may not use our products or storefront for any illegal or unauthorized purpose, nor violate any applicable laws while accessing our services.
        </p>
      </section>

      <section id="general-conditions" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-6">
        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 2 — General Conditions &amp; Intellectual Property</h2>
          <p>
            We reserve the right to refuse service to anyone for any lawful reason. You agree not to reproduce, duplicate, copy, sell, resell, or exploit any part of our website, original product designs, photography, descriptions, or branding without express written permission from Pavira Signature.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 3 — Accuracy &amp; Timeliness of Information</h2>
          <p>
            We make reasonable efforts to ensure specifications, sizing charts, and studio notes are accurate and current. Material on this website is provided for general information, and reliance without confirming project-specific tolerances with our concierge is at your own discretion.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 4 — Modifications to Service &amp; Prices</h2>
          <p>
            Product prices and availability are subject to change without prior notice. We reserve the right to modify, suspend, or discontinue any collection, specification, or service without liability to you or any third party.
          </p>
        </div>
      </section>

      <section id="products-billing" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-6">
        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 5 — Products &amp; Finish Variations</h2>
          <p>
            Certain designs are crafted exclusively online in limited studio batches and are subject to return or replacement strictly according to our Return &amp; Refund Policy. While we calibrate product photography carefully, slight variations in metallic sheen, finish texture, display color calibration, and handcrafted dimensions may occur. We reserve the right to limit sales quantities by customer or region.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 6 — Accuracy of Billing &amp; Account Information</h2>
          <p>
            We reserve the right to decline, limit, or cancel orders that appear fraudulent, unauthorized, or intended for unauthorized commercial resale. You agree to provide accurate, complete billing, delivery address, and contact details for all orders and promptly maintain current account records.
          </p>
        </div>
      </section>

      <section id="third-party-tools" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-6">
        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 7 — Third-Party Payment &amp; Logistics Tools</h2>
          <p>
            Payment processing, analytics, and courier tracking involve third-party partners beyond our direct operational control. Usage of external payment portals or carrier links is subject to the respective provider&apos;s terms and policies.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 8 — User Submissions &amp; Feedback</h2>
          <p>
            If you submit creative suggestions, installation photographs, reviews, or proposals, you grant Pavira Signature a non-exclusive right to review, respond to, or showcase permitted testimonials without compensation obligation.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 9 — Personal Information</h2>
          <p>
            Your submission of personal information through the storefront is governed by our Privacy Policy.
          </p>
        </div>
      </section>

      <section id="errors-prohibited" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-6">
        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 10 — Errors, Inaccuracies &amp; Omissions</h2>
          <p>
            Occasionally our storefront may contain typographical errors or pricing discrepancies. We reserve the right to correct inaccuracies, update specifications, or cancel affected orders prior to dispatch (with a full refund if already charged).
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 11 — Prohibited Uses</h2>
          <p>
            You are prohibited from using our site or content for any unlawful activity, intellectual property infringement, submitting fabricated orders or false information, introducing malicious code, scraping pricing/customer data, or circumventing security and rate-limiting controls.
          </p>
        </div>
      </section>

      <section id="installation-disclaimer" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-4">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">Section 12 — Disclaimer &amp; Wall Installation</h2>
        <p>
          We do not warrant that access to our website will be uninterrupted or error-free. To the maximum extent permitted by law, Pavira Signature shall not be liable for indirect, incidental, or consequential damages arising from site usage or delayed transit.
        </p>
        <div className="bg-[#F9F6F0] border-l-2 border-[#D4AF37] p-5">
          <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#0C3A2E] mb-1">
            Installation Responsibility
          </p>
          <p className="text-sm text-[#1A1A1A]/85">
            Architectural metal art, clocks, and multi-panel setups require appropriate masonry/drywall anchors suited to your wall structure. Pavira Signature is not liable for damage to walls, property, or artwork caused by improper installation, inadequate mounting fasteners, or incorrect hanging techniques.
          </p>
        </div>
      </section>

      <section id="legal-governance" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-6">
        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 13 — Indemnification</h2>
          <p>
            You agree to indemnify and hold harmless Pavira Signature, its proprietors, employees, artisans, and service partners from claims arising out of your breach of these Terms or violation of applicable law.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 14 — Severability</h2>
          <p>
            If any provision of these Terms is deemed unlawful or unenforceable, the remaining provisions shall continue in full force and effect to the maximum extent permitted by law.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 15 — Termination</h2>
          <p>
            Obligations incurred prior to termination survive termination. We reserve the right to suspend or terminate access if these Terms are breached.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 16 — Entire Agreement</h2>
          <p>
            These Terms of Service, together with our Privacy, Shipping, and Return Policies, constitute the entire agreement between you and Pavira Signature regarding storefront use and purchases.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-brand text-[#1A1A1A] mb-2">Section 17 — Governing Law &amp; Jurisdiction</h2>
          <p>
            These Terms of Service and all transactions shall be governed by the laws of India, with exclusive jurisdiction vested in the courts of{" "}
            <strong className="font-semibold text-[#0C3A2E]">Ahmedabad, Gujarat, India</strong>.
          </p>
        </div>
      </section>

      <section id="changes-contact" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-4">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">Section 18 &amp; 19 — Updates &amp; Contact Information</h2>
        <p>
          You may review the current version of these Terms at any time on this page. Continued use of the website following posted updates constitutes acceptance of the revised Terms. Questions regarding these Terms of Service may be sent to{" "}
          <a href="mailto:care@pavirasignature.in" className="text-[#0C3A2E] font-medium underline underline-offset-4 hover:text-[#D4AF37]">
            care@pavirasignature.in
          </a>
          .
        </p>
      </section>
    </PolicyLayout>
  );
}
