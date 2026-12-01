"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronDown, ArrowRight } from "lucide-react";
import { FULL_AEO_FAQS } from "@/lib/aeoFaqData";

export default function FaqClient() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  return (
    <main className="min-h-screen bg-[#F9F6F0] text-[#1A1A1A] pt-24 pb-24">
      {/* Header Band */}
      <section className="py-20 md:py-24 bg-[#F2EFE9] border-b border-border/60 px-6 text-center">
        <div className="container mx-auto max-w-3xl">
          <p className="text-xs uppercase tracking-[0.35em] text-[#D4AF37] font-semibold mb-4">
            Studio Guide &amp; Answers
          </p>
          <h1 className="text-4xl md:text-5xl font-brand text-[#1A1A1A] leading-tight mb-5">
            Frequently Asked Questions
          </h1>
          <p className="text-sm md:text-base text-muted-foreground font-light leading-relaxed max-w-2xl mx-auto">
            Direct answers covering our Ahmedabad craftsmanship, material finishes, Pan-India free shipping above ₹999, custom sizing, and 14-day returns.
          </p>
        </div>
      </section>

      {/* Accordion List */}
      <div className="container mx-auto px-6 max-w-4xl pt-14">
        <div className="space-y-4">
          {FULL_AEO_FAQS.map((faq, index) => {
            const isExpanded = expandedIndex === index;
            return (
              <div
                key={index}
                className="bg-white border border-[#1A1A1A]/10 hover:border-[#0C3A2E]/35 transition-colors"
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedIndex(isExpanded ? null : index)}
                  className="w-full text-left px-6 py-5 md:px-8 md:py-6 flex items-start justify-between gap-4"
                >
                  <h2 className="text-lg md:text-xl font-serif font-medium text-[#1A1A1A] leading-snug">
                    {faq.question}
                  </h2>
                  <ChevronDown
                    size={20}
                    className={`text-[#0C3A2E] shrink-0 mt-1 transition-transform duration-300 ${
                      isExpanded ? "rotate-180 text-[#D4AF37]" : ""
                    }`}
                  />
                </button>

                <motion.div
                  initial={false}
                  animate={{
                    height: isExpanded ? "auto" : 0,
                    opacity: isExpanded ? 1 : 0,
                  }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-6 md:px-8 md:pb-7 pt-0 border-t border-[#1A1A1A]/5">
                    <p className="pt-4 text-sm md:text-base text-muted-foreground font-light leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* Concierge CTA */}
        <div className="mt-16 p-8 md:p-10 bg-white text-[#1A1A1A] text-center border border-[#1A1A1A]/10">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#D4AF37] font-semibold mb-3">
            Personal Design Concierge
          </p>
          <h2 className="text-2xl md:text-3xl font-brand mb-3">
            Still Have Questions or Custom Sizing Needs?
          </h2>
          <p className="text-sm text-[#1A1A1A]/75 font-light mb-7 max-w-xl mx-auto">
            Reach our Ahmedabad studio team directly at care@pavirasignature.in or submit an inquiry for tailored finishes and dimensions.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#D4AF37] text-[#1A1A1A] hover:bg-[#D4AF37]/85 transition-colors uppercase tracking-[0.2em] text-xs font-bold"
          >
            <span>Contact Concierge</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </main>
  );
}
