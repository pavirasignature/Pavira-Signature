"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { wishlistAPI } from "@/lib/api";
import { Heart, Star, Info, ShieldCheck, Truck, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { getAbsoluteUrl, isExternalUrl } from "@/lib/config";
import Image from "next/image";
import { useStore } from "@/store/useStore";
import toast from "react-hot-toast";
import RelatedProducts from "@/components/sections/RelatedProducts";
import ProductReviews from "@/components/sections/ProductReviews";

interface Product {
  _id: string;
  id?: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  description: string;
  rating: number;
  numReviews?: number;
  category: any;
  image?: string;
  images?: Array<{ url: string } | string>;
  specifications?: Array<{ key: string; value: string }> | Record<string, any>;
  reviews?: any[];
  stock?: number;
  updatedAt?: string;
}

export default function ProductDetailClient({ product }: { product: Product }) {
  const {
    addToCart,
    addToWishlist,
    removeFromWishlist,
    wishlist,
    isInWishlist: checkStoreWishlist,
    token,
  } = useStore();
  const router = useRouter();

  const isOutOfStock = product.stock != null && product.stock <= 0;
  const [quantity, setQuantity] = useState(isOutOfStock ? 0 : 1);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const isValidRemoteUrl = (url: string) => {
    if (!url) return false;
    if (url.includes("file://") || url.includes("D:") || url.includes("Downloads")) return false;
    return isExternalUrl(url) || url.startsWith("/") || url.startsWith("uploads/");
  };

  // Build gallery strictly from authentic uploaded product images
  const rawImageUrls: string[] = [];
  if (Array.isArray(product.images)) {
    for (const img of product.images) {
      const url = typeof img === "string" ? img : img?.url;
      if (url && isValidRemoteUrl(url)) {
        const abs = getAbsoluteUrl(url);
        if (!rawImageUrls.includes(abs)) rawImageUrls.push(abs);
      }
    }
  }
  if (product.image && isValidRemoteUrl(product.image)) {
    const abs = getAbsoluteUrl(product.image);
    if (!rawImageUrls.includes(abs)) rawImageUrls.unshift(abs);
  }

  const galleryImages =
    rawImageUrls.length > 0
      ? rawImageUrls.map((url, idx) => ({
          url,
          label: idx === 0 ? "Primary View" : `Detail View ${idx + 1}`,
        }))
      : [
          {
            url: "/placeholder.jpg",
            label: product.name || "Product Preview",
          },
        ];

  const galleryImageCount = galleryImages.length;

  useEffect(() => {
    if (product && checkStoreWishlist) {
      setIsInWishlist(checkStoreWishlist(product._id || product.id || ""));
    }
  }, [product, wishlist, checkStoreWishlist]);

  useEffect(() => {
    if (!isLightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsLightboxOpen(false);
      if (galleryImageCount > 1) {
        if (e.key === "ArrowRight") {
          setActiveImageIndex((idx) => (idx + 1) % galleryImageCount);
        } else if (e.key === "ArrowLeft") {
          setActiveImageIndex((idx) => (idx - 1 + galleryImageCount) % galleryImageCount);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isLightboxOpen, galleryImageCount]);

  const handleWishlist = async () => {
    if (!token) {
      toast.error("Please sign in to save items to your wishlist");
      router.push("/login");
      return;
    }
    if (!product) return;
    const pid = product._id || product.id;
    if (!pid) return;
    try {
      if (isInWishlist) {
        await wishlistAPI.remove(pid);
        setIsInWishlist(false);
        removeFromWishlist(pid);
        toast.success("Removed from wishlist");
      } else {
        await wishlistAPI.add(pid);
        setIsInWishlist(true);
        addToWishlist(pid);
        toast.success("Added to wishlist", {
          style: { background: "#0C3A2E", color: "#F9F6F0", border: "1px solid #D4AF37" },
          iconTheme: { primary: "#D4AF37", secondary: "#0C3A2E" }
        });
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update wishlist");
    }
  };

  const handleAddToCart = () => {
    if (!token) {
      toast.error("Please sign in to add items to your cart");
      router.push("/login");
      return;
    }
    if (!product) return;
    if (isOutOfStock) {
      toast.error("This piece is currently out of stock", {
        style: { background: "#1A1A1A", color: "#F9F6F0", border: "1px solid #A85751" },
        iconTheme: { primary: "#A85751", secondary: "#F9F6F0" }
      });
      return;
    }
    addToCart(product, quantity);
    toast.success("Added to cart", {
      style: { background: "#0C3A2E", color: "#F9F6F0", border: "1px solid #2A7D6B" },
      iconTheme: { primary: "#2A7D6B", secondary: "#F9F6F0" }
    });
  };

  // Parse authentic specifications stored on the product
  const parsedSpecs: Array<{ label: string; value: string }> = [];
  if (Array.isArray(product.specifications)) {
    for (const item of product.specifications) {
      if (item?.key && item?.value) {
        parsedSpecs.push({ label: String(item.key), value: String(item.value) });
      }
    }
  } else if (product.specifications && typeof product.specifications === "object") {
    for (const [k, v] of Object.entries(product.specifications)) {
      if (k && v !== undefined && v !== null && String(v).trim() !== "") {
        parsedSpecs.push({ label: k, value: String(v) });
      }
    }
  }

  const dimensionSpec = parsedSpecs.find((s) => /dimension|size/i.test(s.label));
  const studioDetails: Array<{ label: string; value: string }> = [
    ...parsedSpecs,
    {
      label: "Availability",
      value: isOutOfStock
        ? "Currently Out of Stock"
        : typeof product.stock === "number"
        ? `${product.stock} ${product.stock === 1 ? "unit" : "units"} ready to ship`
        : "Available",
    },
    {
      label: "Origin",
      value: "Designed & handcrafted in our Ahmedabad studio",
    },
    {
      label: "Packaging & Transit",
      value: "Shock-absorbing reinforced protective packaging with tracking",
    },
    {
      label: "Care Instructions",
      value: "Dust gently with a dry microfiber cloth; avoid abrasive or solvent cleaners",
    },
  ];

  const realReviewCount =
    (Array.isArray(product.reviews) ? product.reviews.length : 0) ||
    Number(product.numReviews || 0);
  const realRating = Number(product.rating || 0);
  const hasDiscount =
    typeof product.compareAtPrice === "number" &&
    product.compareAtPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) *
          100
      )
    : 0;
  const maxSelectableQty = Math.min(100, product.stock || 100);

  return (
    <div className="bg-background text-foreground pt-28 pb-24">
      <div className="container mx-auto px-6 max-w-7xl">
        {/* BREADCRUMBS */}
        <nav className="text-xs uppercase tracking-widest text-muted-foreground mb-8 flex items-center gap-2">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-foreground transition-colors">
            Collections
          </Link>
          <span>/</span>
          <span className="text-foreground font-semibold truncate max-w-xs">
            {product.name}
          </span>
        </nav>

        {/* HERO PRODUCT GRID */}
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 mb-24 items-start">
          {/* LEFT: 7-IMAGE GALLERY */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Active Display with Zoom (B2) and Fullscreen Lightbox */}
            <div 
              className="aspect-[4/3] sm:aspect-[16/11] relative w-full overflow-hidden bg-[#F2EFE9] border border-border group cursor-zoom-in"
              onClick={() => setIsLightboxOpen(true)}
              onMouseMove={(e) => {
                const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - left) / width) * 100;
                const y = ((e.clientY - top) / height) * 100;
                e.currentTarget.style.setProperty('--x', `${x}%`);
                e.currentTarget.style.setProperty('--y', `${y}%`);
              }}
            >
              <Image
                src={galleryImages[activeImageIndex].url}
                alt={`${product.name} - ${galleryImages[activeImageIndex].label}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover object-center transition-transform duration-200 group-hover:scale-150"
                style={{ transformOrigin: 'var(--x, 50%) var(--y, 50%)' }}
              />

              {/* Gallery Prev / Next Controls */}
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous gallery image"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIndex((idx) => (idx - 1 + galleryImages.length) % galleryImages.length);
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white text-[#1A1A1A] p-2 border border-border shadow-sm transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next gallery image"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIndex((idx) => (idx + 1) % galleryImages.length);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white text-[#1A1A1A] p-2 border border-border shadow-sm transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </>
              )}
              
              {/* E2: Pinterest Save Button */}
              <a
                href={`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(`https://pavirasignature.in/products/${product.id}`)}&media=${encodeURIComponent(galleryImages[activeImageIndex].url)}&description=${encodeURIComponent(product.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Save this piece to Pinterest"
                className="absolute top-3 right-3 bg-[#E60023] text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:scale-110 z-10"
                title="Save to Pinterest"
                onClick={(e) => e.stopPropagation()}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                  <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345l-.288 1.148c-.043.167-.142.203-.314.123-1.173-.541-1.906-2.245-1.906-3.619 0-2.946 2.141-5.652 6.177-5.652 3.252 0 5.782 2.316 5.782 5.407 0 3.232-2.037 5.834-4.869 5.834-1.119 0-2.171-.582-2.531-1.269l-.689 2.62c-.249.951-.92 2.138-1.373 2.864 1.054.321 2.176.494 3.333.494 6.62 0 11.988-5.367 11.988-11.987C24.005 5.367 18.637 0 12.017 0z"/>
                </svg>
              </a>

              {/* Fullscreen Lightbox Trigger */}
              <button 
                type="button"
                aria-label="Open full-screen image zoom"
                className="absolute bottom-3 right-3 z-10 bg-white/95 backdrop-blur-sm px-3 py-1.5 text-[11px] uppercase tracking-wider text-[#1A1A1A] font-semibold border border-border hover:bg-white flex items-center gap-1.5 shadow-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsLightboxOpen(true);
                }}
              >
                <Maximize2 size={12} />
                <span>Zoom View</span>
              </button>

              <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 text-[11px] uppercase tracking-wider text-[#1A1A1A] font-semibold border border-border pointer-events-none">
                {galleryImages[activeImageIndex].label}
                {galleryImages.length > 1 ? ` · ${activeImageIndex + 1}/${galleryImages.length}` : ""}
              </div>
            </div>

            {/* Thumbnail Strip (shown when multiple authentic images exist) */}
            {galleryImages.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-2">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`View ${img.label}`}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`aspect-square relative overflow-hidden bg-[#F2EFE9] border transition-all ${
                      activeImageIndex === idx
                        ? "border-[#0C3A2E] ring-2 ring-[#0C3A2E]/20"
                        : "border-border hover:border-foreground/40 opacity-75 hover:opacity-100"
                    }`}
                    title={img.label}
                  >
                    <Image
                      src={img.url}
                      alt={`${product.name} - ${img.label}`}
                      fill
                      sizes="100px"
                      className="object-cover object-center"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: BUYING PANEL (STICKY) */}
          <div className="lg:col-span-5 relative">
            <div className="sticky top-28 space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-2">
                  {typeof product.category === "object" && product.category
                    ? product.category.name
                    : product.category || "Wall Décor"}
                </p>
                <h1 className="text-3xl sm:text-4xl font-brand text-[#1A1A1A] leading-tight mb-3">
                  {product.name}
                </h1>

                {/* Rating & Reviews (only rendered if real reviews exist) */}
                {realReviewCount > 0 && realRating > 0 ? (
                  <div className="flex items-center gap-3">
                    <div className="flex text-[#D4AF37]">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={
                            i < Math.round(realRating)
                              ? "fill-[#D4AF37]"
                              : "text-gray-300"
                          }
                        />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {realRating.toFixed(1)} ({realReviewCount}{" "}
                      {realReviewCount === 1 ? "verified review" : "verified reviews"})
                    </span>
                  </div>
                ) : (
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Handcrafted Signature Edition
                  </p>
                )}
              </div>

              {/* Price & Authentic Stock Status */}
              <div className="border-y border-border/80 py-5 space-y-1.5">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-3xl font-sans font-bold text-[#1A1A1A] tracking-tight">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>
                  {hasDiscount && (
                    <>
                      <span className="text-base text-muted-foreground line-through">
                        ₹{product.compareAtPrice!.toLocaleString("en-IN")}
                      </span>
                      <span className="text-xs font-semibold text-[#0C3A2E] bg-[#D4AF37]/20 px-2 py-0.5">
                        Save {discountPct}%
                      </span>
                    </>
                  )}
                  <span
                    className={`text-xs uppercase tracking-wider font-semibold ${
                      isOutOfStock
                        ? "text-[#A85751]"
                        : typeof product.stock === "number" && product.stock <= 3
                        ? "text-[#B8860B]"
                        : "text-[#2A7D6B]"
                    }`}
                  >
                    {isOutOfStock
                      ? "Out of Stock"
                      : typeof product.stock === "number" && product.stock <= 3
                      ? `Low Stock · Only ${product.stock} left`
                      : "In Stock · Ready to Dispatch"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground font-light">
                  Free shipping on orders above ₹999. Dispatched with protective packaging.
                </p>
              </div>

              {/* Description */}
              <p className="text-sm font-light text-[#1A1A1A]/85 leading-relaxed">
                {product.description}
              </p>

              {/* Authentic Dimension Summary (shown when specified on product) */}
              {dimensionSpec && (
                <div className="p-4 bg-[#F2EFE9] border border-border text-xs space-y-1">
                  <div className="flex justify-between font-medium text-[#1A1A1A]">
                    <span>{dimensionSpec.label}:</span>
                    <span>{dimensionSpec.value}</span>
                  </div>
                </div>
              )}

              {/* Custom sizing/finish consultation note */}
              <div className="pt-1">
                <p className="text-xs text-muted-foreground font-light">
                  Looking for custom dimensions or bespoke finishes?{" "}
                  <Link href="/contact?subject=Custom Inquiry" className="underline text-[#0C3A2E] hover:text-[#1A1A1A] font-medium">
                    Consult our studio team
                  </Link>
                  .
                </p>
              </div>

              {/* Actions */}
              <div className="space-y-3 pt-2">
                <div className="flex gap-3">
                  {/* Quantity */}
                  <div className="flex items-center border border-border bg-white">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1 || isOutOfStock}
                      className="px-3.5 py-3 text-muted-foreground hover:text-foreground disabled:opacity-30"
                    >
                      −
                    </button>
                    <span className="text-xs font-bold w-7 text-center">{quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity(Math.min(maxSelectableQty, quantity + 1))}
                      disabled={quantity >= maxSelectableQty || isOutOfStock}
                      className="px-3.5 py-3 text-muted-foreground hover:text-foreground disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>

                  {/* Add to Cart */}
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                    className="flex-1 bg-[#0C3A2E] text-white hover:bg-[#0C3A2E]/90 py-3.5 px-6 text-xs uppercase tracking-[0.2em] font-semibold transition-colors disabled:bg-[#A85751] disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                  </button>

                  {/* Wishlist */}
                  <button
                    type="button"
                    aria-label="Save to Wishlist"
                    onClick={handleWishlist}
                    title="Save to Wishlist"
                    className={`px-4 border transition-colors flex items-center justify-center ${
                      isInWishlist
                        ? "border-[#D4AF37] bg-[#D4AF37]/10 text-[#D4AF37]"
                        : "border-border text-foreground hover:border-foreground"
                    }`}
                  >
                    <Heart size={18} className={isInWishlist ? "fill-current" : ""} />
                  </button>
                </div>

                {/* Direct Checkout Button */}
                <button
                  type="button"
                  onClick={() => {
                    if (!token) {
                      toast.error("Please sign in to proceed to checkout");
                      router.push("/login");
                      return;
                    }
                    handleAddToCart();
                    if (!isOutOfStock) router.push("/checkout");
                  }}
                  disabled={isOutOfStock}
                  className="w-full py-3.5 border border-[#0C3A2E] text-[#0C3A2E] hover:bg-[#0C3A2E] hover:text-white text-xs uppercase tracking-[0.2em] font-semibold transition-colors disabled:opacity-40"
                >
                  {isOutOfStock ? "Unavailable" : "Buy It Now"}
                </button>
              </div>

              {/* Guarantees */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/80 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Truck size={16} className="text-[#0C3A2E]" />
                  <span>Insured Protective Shipping</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-[#0C3A2E]" />
                  <span>Crafted in Ahmedabad</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SPECIFICATIONS SECTION */}
        <div className="pt-16 pb-20 border-t border-border">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-2">
                Product Overview
              </p>
              <h2 className="text-2xl md:text-3xl font-brand text-[#1A1A1A]">
                Specifications & Care
              </h2>
            </div>

            <div className="bg-white border border-border/90 divide-y divide-border/60">
              {studioDetails.map((detail, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 p-4 text-sm hover:bg-[#FDFBF7] transition-colors"
                >
                  <span className="sm:col-span-4 font-semibold text-[#1A1A1A]">
                    {detail.label}
                  </span>
                  <span className="sm:col-span-8 text-muted-foreground font-light mt-1 sm:mt-0">
                    {detail.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* SIZE VISUALIZATION GUIDE (WHAT SIZE SHOULD I BUY?) */}
        <div className="pt-16 border-t border-border">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-2">
              Wall Proportion Guide
            </p>
            <h2 className="text-2xl md:text-4xl font-brand text-[#1A1A1A] mb-4">
              What Size Should I Buy?
            </h2>
            <p className="text-sm text-muted-foreground font-light">
              Selecting the right proportions ensures your wall art feels like an
              architectural fixture rather than an afterthought.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {[
              {
                size: "Small",
                dims: "60 × 40 cm (24 × 16 in)",
                wall: "4–6 ft wide",
                ideal: "Entryways, powder rooms, or accent pillars",
              },
              {
                size: "Medium",
                dims: "90 × 60 cm (36 × 24 in)",
                wall: "6–8 ft wide",
                ideal: "Study tables, bedroom consoles, or reading corners",
              },
              {
                size: "Large",
                dims: "120 × 80 cm (48 × 32 in)",
                wall: "8–10 ft wide",
                ideal: "Standard 3-seater living sofa walls & dining rooms",
              },
              {
                size: "Statement",
                dims: "150 × 100 cm (60 × 40 in)",
                wall: "10–14 ft wide",
                ideal: "Double-height foyers, grand living rooms & master suites",
              },
            ].map((sz, i) => (
              <div
                key={i}
                className="bg-white p-8 border border-border hover:border-foreground/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-[#F2EFE9] border border-border/60 mb-6 flex items-center justify-center p-4">
                    <div
                      className={`bg-[#0C3A2E] text-white flex items-center justify-center text-[10px] uppercase font-bold tracking-wider ${
                        i === 0
                          ? "w-16 h-10"
                          : i === 1
                          ? "w-24 h-14"
                          : i === 2
                          ? "w-32 h-20"
                          : "w-40 h-24"
                      }`}
                    >
                      {sz.size}
                    </div>
                  </div>
                  <h4 className="font-semibold text-lg text-[#1A1A1A] mb-1">
                    {sz.size}
                  </h4>
                  <p className="text-sm font-medium text-[#0C3A2E] mb-2">
                    {sz.dims}
                  </p>
                  <p className="text-xs text-[#1A1A1A] font-light mb-3">
                    Recommended wall: <strong>{sz.wall}</strong>
                  </p>
                </div>
                <p className="text-[11px] text-muted-foreground border-t border-border/60 pt-3">
                  {sz.ideal}
                </p>
              </div>
            ))}
          </div>

          {/* Trade / Custom Dimensions Banner */}
          <div className="mt-16 bg-[#F2EFE9] border border-border p-8 text-center max-w-3xl mx-auto">
            <h3 className="text-xl font-brand text-[#1A1A1A] mb-2">
              Have Specific Wall Dimensions or Commercial Niches?
            </h3>
            <p className="text-xs text-muted-foreground font-light mb-5 max-w-xl mx-auto">
              We fabricate bespoke dimensions up to 240 cm single panel or
              multi-panel gallery triptychs with project pricing for architects
              and designers.
            </p>
            <Link
              href="/professionals"
              className="inline-flex items-center gap-2 bg-[#0C3A2E] text-white hover:bg-[#0C3A2E]/90 px-6 py-2.5 text-xs uppercase tracking-widest font-semibold transition-colors"
            >
              <span>Consult Trade Team</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* Client Reviews */}
        <ProductReviews
          reviews={product.reviews || []}
          rating={product.rating || 0}
          numReviews={product.numReviews || 0}
        />

        {/* C3: Complete The Look / Related Products */}
        <RelatedProducts productId={product._id || product.id || ""} />
      </div>

      {/* Fullscreen Image Lightbox */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} zoom gallery`}
          className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 md:p-8"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div className="w-full max-w-5xl flex items-center justify-between text-[#F9F6F0] mb-4" onClick={(e) => e.stopPropagation()}>
            <div>
              <p className="font-serif text-lg md:text-xl">{product.name}</p>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
                {galleryImages[activeImageIndex].label}
                {galleryImages.length > 1 ? ` · ${activeImageIndex + 1} of ${galleryImages.length}` : ""}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close zoom gallery"
              onClick={() => setIsLightboxOpen(false)}
              className="p-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div
            className="relative w-full max-w-5xl aspect-[4/3] max-h-[75vh] bg-[#1A1A1A] border border-white/15 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={galleryImages[activeImageIndex].url}
              alt={`${product.name} - ${galleryImages[activeImageIndex].label}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() =>
                    setActiveImageIndex((idx) => (idx - 1 + galleryImages.length) % galleryImages.length)
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-3 bg-black/60 hover:bg-black/80 text-white border border-white/20 transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() =>
                    setActiveImageIndex((idx) => (idx + 1) % galleryImages.length)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-black/60 hover:bg-black/80 text-white border border-white/20 transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
