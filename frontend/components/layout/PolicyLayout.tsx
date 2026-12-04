import React from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Clock, ArrowRight } from "lucide-react";
import PublicLayout from "@/components/layout/PublicLayout";

export interface PolicyTocItem {
  id: string;
  label: string;
}

interface PolicyLayoutProps {
  activePath: "/privacy-policy" | "/refund-policy" | "/shipping-policy" | "/terms-of-service";
  eyebrow: string;
  title: string;
  subtitle: string;
  toc: PolicyTocItem[];
  children: React.ReactNode;
}

const POLICY_TABS = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/refund-policy", label: "Return & Refund Policy" },
  { href: "/shipping-policy", label: "Shipping Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
] as const;

export default function PolicyLayout({
  activePath,
  eyebrow,
  title,
  subtitle,
  toc,
  children,
}: PolicyLayoutProps) {
  const canonicalUrl = `https://pavirasignature.in${activePath}`;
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
        name: title,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <PublicLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <main className="min-h-screen bg-[#F9F6F0] text-[#1A1A1A] pt-20 pb-24">
        {/* Editorial Hero Header */}
        <section className="bg-[#F2EFE9] border-b border-[#1A1A1A]/10 py-14 md:py-20 px-6">
          <div className="container mx-auto max-w-6xl">
            <nav
              aria-label="Breadcrumb"
              className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-6 flex items-center gap-2"
            >
              <Link href="/" className="hover:text-[#0C3A2E] transition-colors">
                Home
              </Link>
              <span>/</span>
              <span>Client Policies</span>
              <span>/</span>
              <span className="text-[#0C3A2E] font-semibold">{title}</span>
            </nav>

            <div className="max-w-3xl">
              <p className="text-[11px] uppercase tracking-[0.32em] text-[#D4AF37] font-semibold mb-3">
                {eyebrow}
              </p>
              <h1 className="text-4xl md:text-5xl font-brand text-[#1A1A1A] leading-tight mb-4">
                {title}
              </h1>
              <p className="text-sm md:text-base text-muted-foreground font-light leading-relaxed">
                {subtitle}
              </p>
            </div>

            {/* Cross-Policy Navigation Strip */}
            <div className="mt-10 pt-6 border-t border-[#1A1A1A]/10 flex flex-wrap gap-2 sm:gap-3">
              {POLICY_TABS.map((tab) => {
                const isActive = tab.href === activePath;
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`px-4 py-2 text-[11px] uppercase tracking-[0.18em] font-semibold border transition-colors ${
                      isActive
                        ? "bg-[#0C3A2E] text-[#F9F6F0] border-[#0C3A2E]"
                        : "bg-white text-[#1A1A1A]/75 border-[#1A1A1A]/12 hover:border-[#0C3A2E] hover:text-[#0C3A2E]"
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Two-Column Editorial Reading Grid */}
        <div className="container mx-auto px-6 max-w-6xl pt-12 md:pt-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Sticky Navigation & Concierge Support */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="bg-white border border-[#1A1A1A]/10 p-6">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-4">
                  In This Document
                </p>
                <ul className="space-y-2 text-xs">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="block py-1.5 text-[#1A1A1A]/75 hover:text-[#0C3A2E] hover:pl-1.5 border-l-2 border-transparent hover:border-[#D4AF37] transition-all"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#0C3A2E] text-[#F9F6F0] p-6 space-y-4">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">
                  Studio Support &amp; Queries
                </p>
                <div className="space-y-3 text-xs text-[#F9F6F0]/85 font-light">
                  <a
                    href="mailto:care@pavirasignature.in"
                    className="flex items-center gap-2.5 hover:text-[#D4AF37] transition-colors"
                  >
                    <Mail size={14} className="text-[#D4AF37] shrink-0" />
                    <span>care@pavirasignature.in</span>
                  </a>
                  <a
                    href="https://wa.me/918487816296"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 hover:text-[#D4AF37] transition-colors"
                  >
                    <Phone size={14} className="text-[#D4AF37] shrink-0" />
                    <span>+91 84878 16296 (WhatsApp / Call)</span>
                  </a>
                  <div className="flex items-start gap-2.5">
                    <MapPin size={14} className="text-[#D4AF37] shrink-0 mt-0.5" />
                    <span>A-47, Nilkanth Arcade Estate, Kathwada, Ahmedabad, Gujarat 382430</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock size={14} className="text-[#D4AF37] shrink-0" />
                    <span>Mon – Sat, 10:00 AM – 6:00 PM IST</span>
                  </div>
                </div>
                <Link
                  href="/contact"
                  className="mt-2 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-semibold text-[#D4AF37] hover:text-white transition-colors pt-2 border-t border-white/10 w-full"
                >
                  <span>Contact Studio Desk</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </aside>

            {/* Right Main Policy Content */}
            <article className="lg:col-span-8 bg-white border border-[#1A1A1A]/10 p-7 sm:p-10 md:p-12 shadow-sm space-y-8 text-[#1A1A1A]/85 text-[15px] font-light leading-relaxed">
              {children}
            </article>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
