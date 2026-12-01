import { Metadata } from "next";
import FaqClient from "./FaqClient";
import PublicLayout from "@/components/layout/PublicLayout";
import { FULL_AEO_FAQS } from "@/lib/aeoFaqData";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | Pavira Signature",
  description:
    "Find answers to common questions regarding Pavira Signature handcrafted decor orders, custom dimensions, international shipping, and returns.",
  alternates: {
    canonical: "https://pavirasignature.in/faq",
  },
  openGraph: {
    title: "Frequently Asked Questions | Pavira Signature",
    description:
      "Find answers to common questions regarding Pavira Signature handcrafted decor orders, custom dimensions, international shipping, and returns.",
    url: "https://pavirasignature.in/faq",
    siteName: "Pavira Signature",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "Pavira Signature - FAQ",
      },
    ],
  },
};

export default function FAQPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FULL_AEO_FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://pavirasignature.in",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "FAQ",
        item: "https://pavirasignature.in/faq",
      },
    ],
  };

  return (
    <PublicLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <FaqClient />
    </PublicLayout>
  );
}
