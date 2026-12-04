"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Truck, ShieldCheck, RefreshCw, ArrowRight } from "lucide-react";

export default function ShippingClient() {
  return (
    <main className="min-h-screen bg-[#F9F6F0] text-[#1A1A1A] pt-24 pb-24">
      <section className="bg-[#F2EFE9] border-b border-[#1A1A1A]/10 py-16 px-6">
        <div className="container mx-auto max-w-4xl">
          <p className="text-[11px] uppercase tracking-[0.32em] text-[#D4AF37] font-semibold mb-3">
            Logistics &amp; After-Care
          </p>
          <h1 className="text-4xl md:text-5xl font-brand text-[#1A1A1A] mb-4">
            Shipping &amp; Returns
          </h1>
          <p className="text-sm md:text-base text-muted-foreground font-light max-w-2xl leading-relaxed">
            Insured Pan-India delivery from our Ahmedabad workshop, with complimentary shipping on orders above ₹999 and responsive client assistance.
          </p>
        </div>
      </section>

      <div className="container mx-auto px-6 max-w-4xl pt-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white border border-[#1A1A1A]/10 p-6">
              <Truck size={20} className="text-[#0C3A2E] mb-3" strokeWidth={1.5} />
              <h2 className="font-serif text-lg text-[#1A1A1A] mb-1">Free Above ₹999</h2>
              <p className="text-xs text-muted-foreground font-light leading-relaxed">
                Complimentary Pan-India delivery on orders ₹999+; ₹99 flat fee below ₹999.
              </p>
            </div>
            <div className="bg-white border border-[#1A1A1A]/10 p-6">
              <ShieldCheck size={20} className="text-[#0C3A2E] mb-3" strokeWidth={1.5} />
              <h2 className="font-serif text-lg text-[#1A1A1A] mb-1">Reinforced Crating</h2>
              <p className="text-xs text-muted-foreground font-light leading-relaxed">
                Multi-layer shock-absorbing packaging engineered for sculptural wall pieces.
              </p>
            </div>
            <div className="bg-white border border-[#1A1A1A]/10 p-6">
              <RefreshCw size={20} className="text-[#0C3A2E] mb-3" strokeWidth={1.5} />
              <h2 className="font-serif text-lg text-[#1A1A1A] mb-1">Verified Support</h2>
              <p className="text-xs text-muted-foreground font-light leading-relaxed">
                Report any transit concern within 48 hours with unboxing media for replacement.
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#1A1A1A]/10 p-8 md:p-10 space-y-6 text-[#1A1A1A]/85 text-[15px] font-light leading-relaxed">
            <div>
              <h2 className="text-2xl font-brand text-[#1A1A1A] mb-3">
                Shipping Timelines
              </h2>
              <p className="mb-4">
                We partner with reputed domestic and international couriers so your artwork arrives intact and tracked end-to-end.
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong className="font-semibold text-[#0C3A2E]">Dispatch Processing:</strong> Ready-to-ship catalog pieces leave our Ahmedabad workshop within 1–2 working days (Monday–Saturday).
                </li>
                <li>
                  <strong className="font-semibold text-[#0C3A2E]">Domestic Transit (India):</strong> Delivery typically completes in 5–8 working days after dispatch (7–10 business days total).
                </li>
                <li>
                  <strong className="font-semibold text-[#0C3A2E]">International Commissions:</strong> Arranged globally in 7–14 business days depending on destination customs.
                </li>
              </ul>
            </div>

            <div className="pt-6 border-t border-[#1A1A1A]/10">
              <h2 className="text-2xl font-brand text-[#1A1A1A] mb-3">
                Returns &amp; Replacements
              </h2>
              <p className="mb-3">
                Report wrong, incomplete, or transit-damaged items within 48 hours of receipt with photos and an unedited unboxing video so we can dispatch a replacement promptly. Eligible standard catalog items in unused sealed packaging may be returned within 14 days under studio approval.
              </p>
              <p>
                Custom-dimensioned and bespoke commissioned pieces are final sale and non-refundable.
              </p>
            </div>

            <div className="pt-6 border-t border-[#1A1A1A]/10 flex flex-wrap gap-4">
              <Link
                href="/shipping-policy"
                className="inline-flex items-center gap-2 bg-[#0C3A2E] text-[#F9F6F0] px-6 py-3 text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#092C23] transition-colors"
              >
                <span>Full Shipping Policy</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/refund-policy"
                className="inline-flex items-center gap-2 border border-[#0C3A2E] text-[#0C3A2E] px-6 py-3 text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#0C3A2E]/5 transition-colors"
              >
                <span>Return &amp; Refund Policy</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
