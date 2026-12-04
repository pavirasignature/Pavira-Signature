import type { Metadata } from "next";
import PolicyLayout from "@/components/layout/PolicyLayout";

export const metadata: Metadata = {
  title: "Privacy Policy | Pavira Signature",
  description:
    "Read the privacy policy of Pavira Signature. Understand how we collect, protect, and handle your personal data.",
  alternates: {
    canonical: "https://pavirasignature.in/privacy-policy",
  },
  openGraph: {
    title: "Privacy Policy | Pavira Signature",
    description:
      "Read the privacy policy of Pavira Signature. Understand how we collect, protect, and handle your personal data.",
    url: "https://pavirasignature.in/privacy-policy",
  },
};

const TOC = [
  { id: "security-approach", label: "Security & Privacy Principles" },
  { id: "info-collected", label: "1. Information We Collect" },
  { id: "payment-info", label: "2. Payment Information" },
  { id: "how-we-use", label: "3. How We Use Information" },
  { id: "sharing", label: "4. How We Share Information" },
  { id: "cookies", label: "5. Cookies Policy" },
  { id: "marketing", label: "6. Marketing Communication" },
  { id: "data-security", label: "7. Data Security & Retention" },
  { id: "consent-rights", label: "8. Consent & Your Rights" },
  { id: "updates", label: "9. Policy Updates & Contact" },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      activePath="/privacy-policy"
      eyebrow="Client Trust & Data Protection"
      title="Privacy Policy"
      subtitle="How Pavira Signature collects, safeguards, uses, and protects your personal details across our storefront, studio inquiries, and order deliveries."
      toc={TOC}
    >
      <div className="space-y-4">
        <p>
          At <strong className="font-semibold text-[#0C3A2E]">Pavira Signature</strong>, we respect your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, store, and share your information when you visit our website, create an account, place an order, or contact us.
        </p>
        <p>
          By using our website, submitting your details, placing an order, or contacting us, you agree to the terms of this Privacy Policy.
        </p>
      </div>

      <section id="security-approach" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-5">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">
          Pavira Signature Approach to Security &amp; Privacy
        </h2>
        <p>
          Pavira Signature takes reasonable technical and organizational security measures to protect customer information and provide a safe shopping experience. We use trusted third-party payment gateway partners for online transactions and never store complete debit card details, credit card numbers, CVV, UPI PINs, net banking passwords, or sensitive banking credentials on our website.
        </p>
        <p>
          We collect customer information strictly to fulfill orders, provide dedicated concierge support, maintain account security, and deliver a tailored shopping experience.
        </p>
      </section>

      <section id="info-collected" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-4">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">1. Information We Collect</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#F9F6F0] border border-[#1A1A1A]/10 p-5">
            <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-[#0C3A2E] mb-3">
              Contact &amp; Delivery Details
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm">
              <li>Full name</li>
              <li>Email address</li>
              <li>Phone number</li>
              <li>Billing and shipping addresses</li>
              <li>Postal code and city details</li>
            </ul>
          </div>
          <div className="bg-[#F9F6F0] border border-[#1A1A1A]/10 p-5">
            <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-[#0C3A2E] mb-3">
              Order &amp; Customization Records
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm">
              <li>Products purchased and bespoke specifications</li>
              <li>Order totals and transaction status</li>
              <li>GST invoices and shipment tracking</li>
              <li>Return, refund, or replacement requests</li>
            </ul>
          </div>
        </div>
        <div className="pt-2">
          <p className="font-medium text-[#1A1A1A] mb-2">Technical &amp; Usage Information:</p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>IP address, browser type, and device information</li>
            <li>Operating system and timestamps of visits</li>
            <li>Pages or products viewed and session interactions</li>
            <li>Essential authentication cookies and session identifiers</li>
          </ul>
        </div>
      </section>

      <section id="payment-info" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">2. Payment Information</h2>
        <p>
          When you complete a prepaid transaction on our website, your payment is processed exclusively through PCI-compliant third-party payment gateway partners (such as Razorpay). Pavira Signature does not store card numbers, CVV codes, UPI PINs, or net banking passwords. Payment verification metadata is retained solely to verify settlement integrity and fulfill your order.
        </p>
      </section>

      <section id="how-we-use" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">3. How We Use Your Information</h2>
        <p>We process your personal details for the following purposes:</p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li>Processing, confirming, and manufacturing your order</li>
          <li>Arranging insured shipping, crating, and courier delivery</li>
          <li>Generating invoices, tracking numbers, and order confirmations</li>
          <li>Confirming custom dimensions or trade specifications</li>
          <li>Providing customer support and handling returns, refunds, or exchanges</li>
          <li>Preventing fraud, duplicate charges, or unauthorized account access</li>
          <li>Sharing product updates or studio announcements where permitted</li>
          <li>Complying with applicable Indian tax, accounting, and legal obligations</li>
        </ul>
      </section>

      <section id="sharing" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">4. How We Share Your Information</h2>
        <p>
          <strong className="font-semibold text-[#0C3A2E]">We never sell or rent your personal information.</strong> We share necessary order details with trusted partners solely to operate our store and deliver your consignment, including courier/logistics providers, payment gateway processors, cloud infrastructure hosts, customer communication tools, and government or tax authorities where required by law.
        </p>
      </section>

      <section id="cookies" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">5. Cookies Policy</h2>
        <p>
          Our website uses essential cookies and browser storage to keep your shopping bag synchronized, maintain authenticated sessions, remember wishlist items, and measure site reliability. You may disable cookies in your browser settings, though checkout and saved account features may be affected.
        </p>
      </section>

      <section id="marketing" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">6. Marketing &amp; Service Communication</h2>
        <p>
          Where permitted, we may share updates about new launches and seasonal collections, and you may opt out of promotional messages at any time. Transactional emails such as order confirmations, invoices, courier tracking, and support replies continue to be sent as required to service your purchase.
        </p>
      </section>

      <section id="data-security" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">7. Data Security &amp; Retention</h2>
        <p>
          We employ encrypted HTTPS transport, hashed authentication credentials, strict role-based controls, and audited server infrastructure. We retain customer and order records only as long as necessary for order support, warranty/returns, tax compliance, accounting, and dispute resolution. While we follow industry best practices, no internet transmission method can be guaranteed 100% impenetrable.
        </p>
      </section>

      <section id="consent-rights" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-4">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">8. User Consent &amp; Your Rights</h2>
        <p>
          By using our website or placing an order, you consent to the collection and use of information as outlined here. You may contact us at{" "}
          <a href="mailto:care@pavirasignature.in" className="text-[#0C3A2E] font-medium underline underline-offset-4 hover:text-[#D4AF37]">
            care@pavirasignature.in
          </a>{" "}
          to request access, correction, update, or deletion of your personal data, subject to statutory tax and accounting retention requirements and identity verification.
        </p>
      </section>

      <section id="updates" className="scroll-mt-28 pt-6 border-t border-[#1A1A1A]/10 space-y-3">
        <h2 className="text-2xl font-brand text-[#1A1A1A]">9. Third-Party Links &amp; Policy Changes</h2>
        <p>
          External links (such as social profiles or courier portals) are governed by their own privacy policies, and Pavira Signature is not responsible for third-party practices. We may update this Privacy Policy periodically to reflect operational or regulatory changes; please check this page for the latest version.
        </p>
      </section>
    </PolicyLayout>
  );
}
