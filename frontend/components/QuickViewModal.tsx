"use client";

import React, { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Star,
  ShoppingCart,
  Minus,
  Plus,
  Truck,
  Shield,
  Award,
  ArrowRight,
  Heart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { getAbsoluteUrl, isExternalUrl } from "@/lib/config";
import { motion } from "framer-motion";

interface QuickViewModalProps {
  product: any;
  onClose: () => void;
}

const isValidImageUrl = (url: string) => {
  if (!url) return false;
  if (url.includes("file://") || url.includes("D:") || url.includes("Downloads")) return false;
  return isExternalUrl(url) || url.startsWith("/") || url.startsWith("uploads/");
};

const getProductGalleryImages = (product: any): string[] => {
  const urls: string[] = [];
  if (product.image && isValidImageUrl(product.image)) {
    urls.push(getAbsoluteUrl(product.image));
  }
  if (Array.isArray(product.images)) {
    for (const img of product.images) {
      const url = typeof img === "string" ? img : img?.url || "";
      if (url && isValidImageUrl(url)) {
        const abs = getAbsoluteUrl(url);
        if (!urls.includes(abs)) urls.push(abs);
      }
    }
  }
  if (urls.length === 0) {
    urls.push(
      "https://rpyviraphzesrexovccp.supabase.co/storage/v1/object/public/uploads/products/eternal-gilded-lotus-wall-art.jpg"
    );
  }
  return urls;
};

export default function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addToCart, addToWishlist, removeFromWishlist, wishlist, token } = useStore();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const productId = product._id || product.id || "";
  const galleryImages = useMemo(() => getProductGalleryImages(product), [product]);
  const productImg = galleryImages[activeImageIdx] || galleryImages[0];
  const isOutOfStock = product?.stock != null && product.stock <= 0;
  const maxStock = product?.stock != null && product.stock > 0 ? Math.min(20, product.stock) : 20;
  const categoryName =
    typeof product.category === "object" && product.category
      ? product.category.name
      : product.category || "Décor";
  const realReviewCount = Number(product.numReviews || 0);
  const realRating = Number(product.rating || 0);
  const hasRealDiscount =
    typeof product.compareAtPrice === "number" && product.compareAtPrice > product.price;
  const discountPct = hasRealDiscount
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const isWishlisted = useMemo(
    () =>
      Array.isArray(wishlist) &&
      wishlist.some((item: any) => item === productId || item?._id === productId),
    [wishlist, productId]
  );

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && galleryImages.length > 1) {
        setActiveImageIdx((prev) => (prev + 1) % galleryImages.length);
      }
      if (e.key === "ArrowLeft" && galleryImages.length > 1) {
        setActiveImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, galleryImages.length]);

  const handleAddToCart = () => {
    if (!token) {
      toast.error("Please sign in to add items to your cart");
      router.push("/login");
      return;
    }
    if (isOutOfStock) {
      toast.error("This item is currently out of stock");
      return;
    }
    addToCart({ ...product, _id: productId, image: productImg }, quantity);
    toast.success("Added to cart", {
      style: { background: "#0C3A2E", color: "#F9F6F0", border: "1px solid #D4AF37" },
      iconTheme: { primary: "#D4AF37", secondary: "#0C3A2E" },
    });
    onClose();
  };

  const handleBuyNow = () => {
    if (!token) {
      toast.error("Please sign in to continue");
      router.push("/login");
      return;
    }
    if (isOutOfStock) return;
    addToCart({ ...product, _id: productId, image: productImg }, quantity);
    router.push("/checkout");
    onClose();
  };

  const handleWishlist = () => {
    if (!token) {
      toast.error("Please sign in to add to wishlist");
      router.push("/login");
      return;
    }
    if (isWishlisted) {
      removeFromWishlist(productId);
    } else {
      addToWishlist(productId);
    }
    toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist", {
      style: { background: "#0C3A2E", color: "#F9F6F0", border: "1px solid #D4AF37" },
      iconTheme: { primary: "#D4AF37", secondary: "#0C3A2E" },
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view for ${product.name}`}
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 16 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative z-10 bg-[#F9F6F0] text-[#1A1A1A] w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-2xl border border-[#0C3A2E]/20"
      >
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 bg-white/95 hover:bg-white text-[#1A1A1A] border border-[#1A1A1A]/15 transition-colors shadow-sm"
          aria-label="Close quick view"
        >
          <X size={18} strokeWidth={1.75} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left — Multi-Image Gallery */}
          <div className="bg-[#F2EFE9] flex flex-col">
            <div className="relative aspect-square overflow-hidden group">
              <Image
                src={productImg}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              {isOutOfStock && (
                <div className="absolute top-4 left-4">
                  <span className="bg-[#A85751] text-[#F9F6F0] px-3 py-1.5 text-[10px] font-semibold tracking-widest uppercase">
                    Out of Stock
                  </span>
                </div>
              )}

              {/* Prev/Next Arrows when multiple images exist */}
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous product image"
                    onClick={() =>
                      setActiveImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white text-[#1A1A1A] border border-[#1A1A1A]/15 transition-colors shadow-sm"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next product image"
                    onClick={() =>
                      setActiveImageIdx((prev) => (prev + 1) % galleryImages.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white text-[#1A1A1A] border border-[#1A1A1A]/15 transition-colors shadow-sm"
                  >
                    <ChevronRight size={16} />
                  </button>
                </>
              )}

              {/* Wishlist button */}
              <button
                type="button"
                onClick={handleWishlist}
                className="absolute top-4 left-4 p-2.5 bg-white/95 hover:bg-white border border-[#1A1A1A]/15 transition-colors shadow-sm"
                style={isOutOfStock ? { top: "3.25rem" } : undefined}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart
                  size={17}
                  className={isWishlisted ? "fill-[#A85751] text-[#A85751]" : "text-[#1A1A1A]"}
                  strokeWidth={1.5}
                />
              </button>
            </div>

            {galleryImages.length > 1 && (
              <div className="grid grid-cols-5 gap-2 p-3 bg-[#F2EFE9] border-t border-[#1A1A1A]/10">
                {galleryImages.slice(0, 5).map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={`aspect-square relative overflow-hidden border transition-all ${
                      activeImageIdx === idx
                        ? "border-[#0C3A2E] ring-1 ring-[#0C3A2E]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover object-center"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right — Details */}
          <div className="p-7 md:p-10 flex flex-col justify-between bg-[#F9F6F0]">
            <div>
              {/* Category */}
              <p className="text-[11px] text-[#0C3A2E] uppercase tracking-[0.25em] font-semibold mb-2">
                {categoryName}
              </p>

              {/* Product Name */}
              <h2 className="text-2xl md:text-3xl font-serif font-medium text-[#1A1A1A] leading-tight mb-3">
                {product.name}
              </h2>

              {/* Genuine Rating — only rendered when real reviews exist */}
              {realReviewCount > 0 && realRating > 0 && (
                <div className="flex items-center gap-2.5 mb-5">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        className={
                          i < Math.round(realRating)
                            ? "fill-[#D4AF37] text-[#D4AF37]"
                            : "text-[#1A1A1A]/15"
                        }
                      />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {realRating.toFixed(1)} ({realReviewCount} {realReviewCount === 1 ? "review" : "reviews"})
                  </span>
                </div>
              )}

              {/* Price */}
              <div className="mb-5 pb-5 border-b border-[#1A1A1A]/10 flex flex-wrap items-baseline gap-3">
                <span className="text-2xl md:text-3xl font-sans font-semibold text-[#1A1A1A]">
                  ₹{product.price?.toLocaleString("en-IN")}
                </span>
                {hasRealDiscount && (
                  <>
                    <span className="text-sm text-muted-foreground line-through">
                      ₹{product.compareAtPrice.toLocaleString("en-IN")}
                    </span>
                    {discountPct > 0 && (
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2A7D6B]">
                        Save {discountPct}%
                      </span>
                    )}
                  </>
                )}
              </div>

              {/* Description */}
              {product.description && (
                <p className="text-sm text-[#1A1A1A]/75 font-light leading-relaxed mb-6 line-clamp-4">
                  {product.description}
                </p>
              )}

              {/* Quantity */}
              {!isOutOfStock && (
                <div className="mb-6">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#1A1A1A]/70 mb-2.5">
                    Quantity
                  </p>
                  <div className="inline-flex items-center border border-[#1A1A1A]/20 bg-white">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-4 py-2.5 hover:bg-[#F2EFE9] transition-colors text-[#1A1A1A]"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="px-5 py-2.5 text-sm font-semibold text-[#1A1A1A] min-w-[52px] text-center border-x border-[#1A1A1A]/15">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity(Math.min(maxStock, quantity + 1))}
                      className="px-4 py-2.5 hover:bg-[#F2EFE9] transition-colors text-[#1A1A1A]"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              )}

              {/* Delivery Estimate */}
              <div className="flex items-center gap-3 text-xs text-muted-foreground mb-6 pb-5 border-b border-[#1A1A1A]/10">
                <Truck size={15} className="text-[#0C3A2E]" strokeWidth={1.5} />
                <span>Complimentary Pan-India delivery on orders above ₹999</span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              {isOutOfStock ? (
                <button
                  type="button"
                  disabled
                  className="w-full py-3.5 text-xs font-semibold uppercase tracking-widest bg-[#A85751]/10 text-[#A85751] border border-[#A85751]/30 cursor-not-allowed text-center"
                >
                  Out of Stock
                </button>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="w-full bg-[#0C3A2E] text-[#F9F6F0] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#092C23] transition-colors flex items-center justify-center gap-2"
                  >
                    <ShoppingCart size={15} strokeWidth={1.75} />
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="w-full border border-[#0C3A2E] text-[#0C3A2E] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#0C3A2E]/5 transition-colors"
                  >
                    Buy Now
                  </button>
                </div>
              )}

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-3 pt-4 mt-2 border-t border-[#1A1A1A]/10">
                <div className="flex flex-col items-center text-center gap-1.5">
                  <Shield size={16} className="text-[#0C3A2E]" strokeWidth={1.5} />
                  <span className="text-[10px] text-muted-foreground leading-tight font-medium">
                    Reinforced Packing
                  </span>
                </div>
                <div className="flex flex-col items-center text-center gap-1.5">
                  <Award size={16} className="text-[#0C3A2E]" strokeWidth={1.5} />
                  <span className="text-[10px] text-muted-foreground leading-tight font-medium">
                    Studio Crafted
                  </span>
                </div>
                <div className="flex flex-col items-center text-center gap-1.5">
                  <Truck size={16} className="text-[#0C3A2E]" strokeWidth={1.5} />
                  <span className="text-[10px] text-muted-foreground leading-tight font-medium">
                    Insured Transit
                  </span>
                </div>
              </div>

              {/* View Full Details */}
              <Link
                href={`/products/${product.slug || productId}`}
                onClick={onClose}
                className="flex items-center justify-center gap-2 text-xs text-[#0C3A2E] hover:text-[#D4AF37] transition-colors pt-3 font-semibold uppercase tracking-[0.18em]"
              >
                <span>View Full Piece Details</span>
                <ArrowRight size={14} strokeWidth={2} />
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
