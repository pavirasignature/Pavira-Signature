"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { productService, featuredProductService } from "@/lib/services";
import ProductCard, { ProductSkeleton } from "@/components/ProductCard";
import QuickViewModal from "@/components/QuickViewModal";
import { HOME_AEO_FAQS } from "@/lib/aeoFaqData";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Sparkles,
} from "lucide-react";

export default function HomeClient() {
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [bestSellers, setBestSellers] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<any>(null);

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        const [prodRes, bestRes] = await Promise.all([
          productService.getProducts({ limit: 6 }),
          featuredProductService.getBestSellers(4).catch(() => []),
        ]);
        const list = Array.isArray(prodRes.data) ? prodRes.data : [];
        setFeaturedProducts(list.slice(0, 6));
        setBestSellers(Array.isArray(bestRes) ? bestRes.slice(0, 4) : []);
      } catch (err) {
        console.error("Failed to fetch collections", err);
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchCollections();
  }, []);

  const categories = [
    {
      title: "Wall Clocks",
      slug: "wall-clocks",
      desc: "Silent sweep, architectural timepieces",
      image:
        "https://rpyviraphzesrexovccp.supabase.co/storage/v1/object/public/uploads/products/aura-silent-brushed-gold-wall-clock.jpg",
    },
    {
      title: "Wall Art",
      slug: "wall-arts",
      desc: "Layered metal and precision-cut panels",
      image:
        "https://rpyviraphzesrexovccp.supabase.co/storage/v1/object/public/uploads/products/eternal-gilded-lotus-wall-art.jpg",
    },
    {
      title: "Canvas",
      slug: "canvas",
      desc: "Textured mixed-media wall canvasses",
      image:
        "https://rpyviraphzesrexovccp.supabase.co/storage/v1/object/public/uploads/collections/canvas-art.jpg",
    },
    {
      title: "Designer Décor",
      slug: "designer-decor",
      desc: "Accent pieces and handcrafted accents",
      image:
        "https://rpyviraphzesrexovccp.supabase.co/storage/v1/object/public/uploads/collections/designer-decor.jpg",
    },
  ];

  const manufacturingSteps = [
    {
      num: "01",
      title: "Design",
      desc: "Original silhouettes drafted in our Ahmedabad studio, proportioned specifically for modern Indian living spaces.",
    },
    {
      num: "02",
      title: "Precision Cutting",
      desc: "Industrial-grade fiber laser and CNC routers achieve micro-millimeter edge accuracy across metal and high-density panels.",
    },
    {
      num: "03",
      title: "Layering",
      desc: "Architectural stacking creates true 3D visual relief, casting natural ambient shadows without visual clutter.",
    },
    {
      num: "04",
      title: "Finishing",
      desc: "Multi-stage anti-corrosion priming followed by hand-rubbed matte textures, antique golds, and deep forest hues.",
    },
    {
      num: "05",
      title: "Quality Check",
      desc: "Every face, edge bevel, concealed wall mount, and surface finish undergoes a comprehensive inspection before sign-off.",
    },
    {
      num: "06",
      title: "Packed & Delivered",
      desc: "Shock-absorbing reinforced packaging and custom wooden crating ensure safe, zero-damage arrival anywhere in India.",
    },
  ];

  const roomCollections = [
    {
      room: "Living Room",
      desc: "Expansive focal artwork designed for 8–12 ft sofa walls.",
      link: "/products?category=wall-arts",
      image:
        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80",
    },
    {
      room: "Bedroom",
      desc: "Restful palettes and organic geometry above headboards.",
      link: "/products?category=canvas",
      image:
        "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80",
    },
    {
      room: "Dining Area",
      desc: "Intimate, conversation-starting wall sculptures.",
      link: "/products?category=wall-arts",
      image:
        "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=800&q=80",
    },
    {
      room: "Office",
      desc: "Clean geometric symmetry for focused commercial environments.",
      link: "/products?category=wall-clocks",
      image:
        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
    },
    {
      room: "Entryway",
      desc: "Statement pieces making an immediate, memorable first impression.",
      link: "/products?category=designer-decor",
      image:
        "https://rpyviraphzesrexovccp.supabase.co/storage/v1/object/public/uploads/collections/decorative-mirrors.jpg",
    },
  ];

  const studioGuarantees = [
    {
      title: "Direct Studio Craftsmanship",
      desc: "Every clock, wall panel, and metal art piece is designed and finished in-house at our Ahmedabad studio without third-party markups.",
      icon: Sparkles,
    },
    {
      title: "Insured Crated Transit",
      desc: "Reinforced protective packaging and tracked pan-India courier delivery, with free shipping on orders above ₹999.",
      icon: Truck,
    },
    {
      title: "Custom Proportions & Support",
      desc: "Bespoke wall dimensions, trade pricing for architects, and responsive post-delivery assistance from our concierge.",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="bg-background text-foreground overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[92vh] flex flex-col items-center justify-center pt-28 pb-20 px-6 bg-gradient-to-b from-[#EDE8DF] via-[#F4F0E8] to-background text-center">
        {/* Mandala Geometry Background */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
          <svg
            viewBox="0 0 1000 1000"
            className="w-[800px] h-[800px] sm:w-[90vw] sm:h-[90vw] md:w-[75vw] md:h-[75vw] lg:w-[65vw] lg:h-[65vw] max-w-[1300px] max-h-[1300px] opacity-[0.15]"
            style={{ animation: "spin-slow 120s linear infinite" }}
          >
            {/* Outer ring of petals */}
            {[...Array(16)].map((_, i) => (
              <g key={`outer-${i}`} transform={`rotate(${i * 22.5} 500 500)`}>
                <ellipse cx="500" cy="150" rx="30" ry="90" fill="none" stroke="#0C3A2E" strokeWidth="1.5" />
              </g>
            ))}
            {/* Second ring */}
            {[...Array(12)].map((_, i) => (
              <g key={`mid-${i}`} transform={`rotate(${i * 30} 500 500)`}>
                <ellipse cx="500" cy="215" rx="22" ry="65" fill="none" stroke="#0C3A2E" strokeWidth="1.2" />
              </g>
            ))}
            {/* Inner ring of petals */}
            {[...Array(8)].map((_, i) => (
              <g key={`inner-${i}`} transform={`rotate(${i * 45} 500 500)`}>
                <ellipse cx="500" cy="285" rx="18" ry="50" fill="none" stroke="#0C3A2E" strokeWidth="1" />
              </g>
            ))}
            {/* Concentric circles */}
            <circle cx="500" cy="500" r="360" fill="none" stroke="#0C3A2E" strokeWidth="1" />
            <circle cx="500" cy="500" r="280" fill="none" stroke="#0C3A2E" strokeWidth="0.8" />
            <circle cx="500" cy="500" r="200" fill="none" stroke="#0C3A2E" strokeWidth="0.8" />
            <circle cx="500" cy="500" r="120" fill="none" stroke="#0C3A2E" strokeWidth="0.6" />
            {/* Innermost decorative circle */}
            <circle cx="500" cy="500" r="50" fill="none" stroke="#0C3A2E" strokeWidth="1.2" />
            {/* Diamond points on outer ring */}
            {[...Array(8)].map((_, i) => (
              <g key={`diamond-${i}`} transform={`rotate(${i * 45} 500 500)`}>
                <polygon points="500,45 508,75 500,105 492,75" fill="none" stroke="#0C3A2E" strokeWidth="1" />
              </g>
            ))}
            {/* Radiating lines */}
            {[...Array(24)].map((_, i) => (
              <line
                key={`line-${i}`}
                x1="500"
                y1="120"
                x2="500"
                y2="40"
                stroke="#0C3A2E"
                strokeWidth="0.6"
                transform={`rotate(${i * 15} 500 500)`}
              />
            ))}
          </svg>
        </div>

        <div className="max-w-4xl mx-auto flex flex-col items-center relative z-10">
          <div className="inline-flex items-center gap-3 mb-6">
            <span className="h-[1px] w-8 bg-[#D4AF37]" />
            <p className="text-[11px] md:text-xs uppercase tracking-[0.35em] font-semibold text-[#0C3A2E]">
              Ahmedabad Design Studio
            </p>
            <span className="h-[1px] w-8 bg-[#D4AF37]" />
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-brand font-normal text-[#1A1A1A] leading-[1.08] mb-6 tracking-tight">
            Statement Wall Décor for{" "}
            <span className="text-[#0C3A2E]">Architectural</span> Living Spaces
          </h1>
          <p className="text-base sm:text-lg font-light text-muted-foreground mb-10 max-w-2xl leading-relaxed">
            Precision-crafted wall clocks, layered metal art, and bespoke interior accents engineered for modern homes.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link
              href="/products"
              className="inline-flex items-center gap-3 bg-[#0C3A2E] text-[#F9F6F0] hover:bg-[#092C23] px-9 py-4 uppercase tracking-[0.22em] text-xs font-semibold transition-all duration-300 shadow-md hover:shadow-lg"
            >
              <span>Explore Collection</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/professionals"
              className="inline-flex items-center gap-3 border border-[#0C3A2E]/35 text-[#0C3A2E] hover:border-[#0C3A2E] hover:bg-[#0C3A2E]/5 px-8 py-4 uppercase tracking-[0.22em] text-xs font-semibold transition-all duration-300"
            >
              <span>Bespoke &amp; Trade</span>
            </Link>
          </div>
        </div>
      </section>

      {/* STUDIO TRUST RIBBON */}
      <div className="border-y border-[#1A1A1A]/10 bg-[#F2EFE9] py-4 px-6">
        <div className="container mx-auto max-w-6xl grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-[11px] uppercase tracking-[0.2em] text-[#0C3A2E] font-semibold">
          <div className="flex items-center justify-center gap-2">
            <Sparkles size={14} className="text-[#D4AF37]" />
            <span>Handcrafted in Ahmedabad</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Truck size={14} className="text-[#D4AF37]" />
            <span>Free Insured Shipping Above ₹999</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck size={14} className="text-[#D4AF37]" />
            <span>Bespoke Sizing for Architects</span>
          </div>
        </div>
      </div>

      {/* 2. FEATURED COLLECTION (Immediately Below Hero) */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-14 gap-4 border-b border-border/60 pb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-2">
                Curated Selection
              </p>
              <h2 className="text-3xl md:text-4xl font-brand text-[#1A1A1A]">
                Featured Collection
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-[#0C3A2E] hover:text-[#D4AF37] transition-colors"
            >
              <span>View All Pieces</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {loadingProducts ? (
              [...Array(6)].map((_, i) => <ProductSkeleton key={i} />)
            ) : featuredProducts.length > 0 ? (
              featuredProducts.map((product: any, idx: number) => (
                <ProductCard
                  key={product._id || product.id}
                  product={product}
                  priority={idx < 3}
                  onQuickView={setQuickViewProduct}
                />
              ))
            ) : (
              <p className="text-muted-foreground col-span-full py-12 text-center">
                Our latest collection is currently being updated.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 3. SHOP BY CATEGORY */}
      <section className="py-24 bg-[#F2EFE9] border-y border-border/60">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-2">
              Browse Collections
            </p>
            <h2 className="text-3xl md:text-4xl font-brand text-[#1A1A1A] mb-4">
              Shop by Category
            </h2>
            <p className="text-sm text-muted-foreground font-light">
              Architectural décor crafted to bring warmth, scale, and character
              to every wall.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat, i) => (
              <Link
                key={i}
                href={`/products?category=${cat.slug}`}
                className="group relative bg-white border border-border/70 overflow-hidden transition-all duration-300 hover:border-foreground/40 hover:shadow-md flex flex-col"
              >
                <div className="aspect-[4/5] relative w-full overflow-hidden bg-muted">
                  <Image
                    src={cat.image}
                    alt={cat.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                </div>
                <div className="p-6 bg-white flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="text-lg font-serif font-medium text-[#1A1A1A] group-hover:text-[#0C3A2E] transition-colors mb-1">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-muted-foreground font-light leading-relaxed">
                      {cat.desc}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0C3A2E] group-hover:text-[#D4AF37] transition-colors">
                    Explore <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. THE PAVIRA DIFFERENCE (Why Pavira?) */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-2">
              Our Promise
            </p>
            <h2 className="text-3xl md:text-4xl font-brand text-[#1A1A1A] mb-4">
              The Pavira Difference
            </h2>
            <p className="text-muted-foreground font-light text-sm">
              We design and build contemporary wall décor with authentic
              materials, precision manufacturing, and rigorous quality control.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                title: "Designed to Impress",
                desc: "Original designs created for contemporary interiors, blending understated minimalism with bold scale.",
              },
              {
                title: "Premium Materials",
                desc: "Carefully selected materials and finishes, from structural metals to high-density composite substrates.",
              },
              {
                title: "Made With Precision",
                desc: "Every layer, edge and finish is inspected before dispatch to ensure structural integrity and flawless finish.",
              },
              {
                title: "Made for Indian Homes",
                desc: "Designed around Indian interior spaces, ceiling heights, wall sizes, lighting conditions, and lifestyles.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="p-8 border border-border/80 bg-white flex flex-col items-start text-left"
              >
                <div className="w-10 h-10 rounded-full bg-[#0C3A2E]/10 text-[#0C3A2E] flex items-center justify-center mb-6">
                  <CheckCircle2 size={20} strokeWidth={2} />
                </div>
                <h3 className="text-lg font-semibold text-[#1A1A1A] mb-3">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground font-light leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FROM RAW MATERIAL TO SIGNATURE PIECE (Manufacturing Process) */}
      <section className="py-24 bg-white text-[#1A1A1A]">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-20 max-w-3xl mx-auto">
            <p className="text-xs uppercase tracking-[0.3em] text-[#D4AF37] font-semibold mb-3">
              Craftsmanship & Engineering
            </p>
            <h2 className="text-3xl md:text-5xl font-brand mb-6 text-[#1A1A1A]">
              From Raw Material to Signature Piece
            </h2>
            <p className="text-[#1A1A1A]/75 font-light text-base leading-relaxed">
              Every Pavira piece is designed, cut, finished, and packaged inside
              our Ahmedabad workshop. We control the entire process from first
              cut to final dispatch.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {manufacturingSteps.map((step, idx) => (
              <div
                key={idx}
                className="p-8 bg-[#F9F6F0] border border-[#1A1A1A]/10 flex flex-col justify-between backdrop-blur-sm"
              >
                <div>
                  <span className="text-3xl font-brand text-[#D4AF37] block mb-4">
                    {step.num}
                  </span>
                  <h3 className="text-xl font-medium text-[#1A1A1A] mb-3">
                    {step.title}
                  </h3>
                  <p className="text-sm font-light text-[#1A1A1A]/70 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>



      {/* BEST SELLING COLLECTION (Shown when best sellers exist) */}
      {bestSellers.length > 0 && (
        <section className="py-20 bg-[#F9F6F0] border-t border-border/60">
          <div className="container mx-auto px-6 max-w-7xl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4 border-b border-border/60 pb-6">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-2">
                  Collector Favorites
                </p>
                <h2 className="text-3xl md:text-4xl font-brand text-[#1A1A1A]">
                  Best-Selling Pieces
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-[#0C3A2E] hover:text-[#D4AF37] transition-colors"
              >
                <span>Shop Best Sellers</span>
                <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {bestSellers.map((product: any) => (
                <ProductCard
                  key={product._id || product.id}
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CURATED BY SPACE */}
      <section className="py-20 bg-[#F2EFE9] border-t border-border/60">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4 border-b border-border/60 pb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-2">
                Architectural Placement
              </p>
              <h2 className="text-3xl md:text-4xl font-brand text-[#1A1A1A]">
                Curated by Interior Space
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-[#0C3A2E] hover:text-[#D4AF37] transition-colors"
            >
              <span>Browse Full Catalog</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {roomCollections.map((room, idx) => (
              <Link
                key={idx}
                href={room.link}
                className="group relative bg-white border border-border/70 hover:border-[#0C3A2E]/40 transition-all overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] relative w-full overflow-hidden bg-muted">
                  <Image
                    src={room.image}
                    alt={`${room.room} wall décor`}
                    fill
                    sizes="(max-width: 768px) 100vw, 20vw"
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="text-base font-serif font-medium text-[#1A1A1A] group-hover:text-[#0C3A2E] transition-colors mb-1">
                      {room.room}
                    </h3>
                    <p className="text-xs text-muted-foreground font-light leading-relaxed">
                      {room.desc}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CLIENT ASSURANCES & STUDIO GUARANTEES */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-2">
              Studio Assurance
            </p>
            <h2 className="text-3xl md:text-4xl font-brand text-[#1A1A1A] mb-4">
              Crafted With Accountability
            </h2>
            <p className="text-sm text-muted-foreground font-light">
              Built for homeowners, interior designers, and architects across
              India with transparent pricing and quality assurance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {studioGuarantees.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border border-border/80 p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-full bg-[#0C3A2E]/10 text-[#0C3A2E] flex items-center justify-center mb-5">
                    <item.icon size={20} strokeWidth={1.7} />
                  </div>
                  <h3 className="text-lg font-semibold text-[#1A1A1A] mb-3">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground font-light leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>



      {/* 9. DIRECT ANSWERS / FREQUENTLY ASKED (AEO & GEO) */}
      <section className="py-20 bg-[#F2EFE9] border-t border-border/60">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 border-b border-border/60 pb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-2">
                Studio Guide &amp; Answers
              </p>
              <h2 className="text-3xl md:text-4xl font-brand text-[#1A1A1A]">
                Frequently Asked Questions
              </h2>
            </div>
            <Link
              href="/faq"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-[#0C3A2E] hover:text-[#D4AF37] transition-colors"
            >
              <span>View All Answers</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {HOME_AEO_FAQS.map((item, idx) => (
              <article
                key={idx}
                className="bg-white border border-border/70 p-7 flex flex-col justify-between"
              >
                <h3 className="text-lg font-serif font-medium text-[#1A1A1A] mb-3 leading-snug">
                  {item.question}
                </h3>
                <p className="text-sm text-muted-foreground font-light leading-relaxed">
                  {item.answer}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 10. PAVIRA FOR DESIGN PROFESSIONALS (B2B Trade Section) */}
      <section className="py-24 bg-white text-[#1A1A1A]">
        <div className="container mx-auto px-6 max-w-5xl text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-[#D4AF37] font-semibold mb-4">
            B2B Trade Program
          </p>
          <h2 className="text-3xl md:text-5xl font-brand mb-6 text-[#1A1A1A]">
            Pavira for Design Professionals
          </h2>
          <p className="text-base text-[#1A1A1A]/75 font-light max-w-2xl mx-auto leading-relaxed mb-10">
            We partner with architects, interior designers, and hospitality
            developers to deliver statement wall art for high-end residences,
            luxury hotels, and commercial developments.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-left max-w-4xl mx-auto mb-12">
            {[
              "Custom dimensions",
              "Multiple quantities",
              "Finish customization",
              "Project pricing",
              "Dedicated support",
            ].map((benefit, i) => (
              <div
                key={i}
                className="p-4 bg-[#F9F6F0] border border-[#1A1A1A]/10 flex flex-col items-center text-center"
              >
                <CheckCircle2
                  size={18}
                  className="text-[#D4AF37] mb-2 shrink-0"
                />
                <span className="text-xs text-[#1A1A1A]/85 font-medium">
                  {benefit}
                </span>
              </div>
            ))}
          </div>

          <Link
            href="/professionals"
            className="inline-flex items-center gap-3 bg-[#D4AF37] text-[#1A1A1A] hover:bg-[#D4AF37]/85 px-9 py-4 uppercase tracking-[0.2em] text-xs font-bold transition-all shadow-lg"
          >
            <span>REQUEST TRADE CATALOGUE</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
}
