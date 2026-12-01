export interface AeoFaqItem {
  question: string;
  answer: string;
}

export const HOME_AEO_FAQS: AeoFaqItem[] = [
  {
    question: "Where are Pavira Signature wall clocks and metal wall art crafted?",
    answer:
      "Every Pavira Signature clock, layered 3D mandala, CNC wall panel, and metal wall sculpture is designed, precision-cut, hand-finished with anti-corrosion primers, and inspected in-house at our Ahmedabad, Gujarat studio.",
  },
  {
    question: "How much does shipping cost and how long does delivery take across India?",
    answer:
      "Pan-India insured delivery is complimentary (₹0) on orders of ₹999 or above, and ₹99 for orders under ₹999. Standard orders ship in shock-absorbing reinforced protective packaging and arrive within 7 to 10 business days with tracking.",
  },
  {
    question: "Can I order custom wall art dimensions or trade finishes for interior projects?",
    answer:
      "Yes. Through our Pavira for Design Professionals program, architects, interior designers, and hospitality developers can commission custom dimensions up to 240 cm single panels or multi-panel triptychs with tailored metallic, champagne gold, charcoal, or walnut finishes.",
  },
  {
    question: "What is Pavira Signature's return and exchange policy?",
    answer:
      "Standard catalog items in unused original condition may be returned within 14 days of delivery. Custom-sized dimensions and commissioned bespoke pieces are final sale.",
  },
];

export const FULL_AEO_FAQS: AeoFaqItem[] = [
  ...HOME_AEO_FAQS,
  {
    question: "Do Pavira Signature wall clocks use silent sweep movements?",
    answer:
      "Yes. Our brushed gold and architectural wall clocks are built with silent sweep quartz mechanisms designed to run without audible ticking in bedrooms, living rooms, and offices.",
  },
  {
    question: "Do you offer international shipping?",
    answer:
      "Yes, we arrange international shipping with reinforced gallery-grade crating. Shipping charges and transit times vary by destination country and artwork dimensions.",
  },
  {
    question: "How should I clean and maintain metallic and birch wood wall décor?",
    answer:
      "Dust surfaces gently with a dry microfiber cloth. Avoid wet wipes, ammonia, or abrasive solvent cleaners to preserve the hand-rubbed matte textures and anti-corrosion finishes.",
  },
];
