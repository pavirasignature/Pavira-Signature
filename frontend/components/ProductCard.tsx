"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Star, ShoppingCart, Heart, Eye } from "lucide-react";
import { useStore } from "@/store/useStore";
import toast from "react-hot-toast";
import { config, getAbsoluteUrl, isExternalUrl } from "@/lib/config";

interface Product {
  _id?: string;
  id?: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  image?: string;
  images?: { url: string }[];
  rating: number;
  numReviews?: number;
  slug: string;
  category?: any;
  description?: string;
  stock?: number;
  createdAt?: string;
  isBestSeller?: boolean;
  isLimited?: boolean;
  material?: string;
  dimensions?: string;
}

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  onQuickView?: (product: Product) => void;
}

const getProductImage = (product: Product) => {
  const isValidRemoteUrl = (url: string) => {
    if (!url) return false;
    if (url.includes("file://") || url.includes("D:") || url.includes("Downloads")) return false;
    return isExternalUrl(url) || url.startsWith("/") || url.startsWith("uploads/");
  };

  const withCacheBust = (url: string) => {
    const v = (product as any)?.updatedAt;
    if (!v) return url;
    if (url.includes("?")) return `${url}&v=${encodeURIComponent(String(v))}`;
    return `${url}?v=${encodeURIComponent(String(v))}`;
  };

  if (product.images && product.images.length > 0) {
    for (const img of product.images) {
      const url = typeof img === "string" ? img : (img && typeof img === "object" ? (img as any).url : "");
      if (url && isValidRemoteUrl(url)) return withCacheBust(getAbsoluteUrl(url));
    }
  }

  if (product.image && isValidRemoteUrl(product.image)) {
    return withCacheBust(getAbsoluteUrl(product.image));
  }

  const name = product.name.toLowerCase();
  if (name.includes("lotus") || name.includes("wall art")) return "https://rpyviraphzesrexovccp.supabase.co/storage/v1/object/public/uploads/products/eternal-gilded-lotus-wall-art.jpg";
  if (name.includes("clock")) return "https://rpyviraphzesrexovccp.supabase.co/storage/v1/object/public/uploads/products/aura-silent-brushed-gold-wall-clock.jpg";
  if (name.includes("mandala")) return "https://rpyviraphzesrexovccp.supabase.co/storage/v1/object/public/uploads/products/sacred-geometry-3d-mandala.jpg";
  if (name.includes("candle") || name.includes("scented")) return "https://rpyviraphzesrexovccp.supabase.co/storage/v1/object/public/uploads/products/royal-scented-luxury-candle-set.jpg";
  if (name.includes("panels") || name.includes("panel") || name.includes("mdf")) return "https://rpyviraphzesrexovccp.supabase.co/storage/v1/object/public/uploads/products/majestic-metallic-cnc-wall-panel.jpg";
  if (name.includes("grill") || name.includes("door")) return "https://rpyviraphzesrexovccp.supabase.co/storage/v1/object/public/uploads/products/imperial-rustproof-main-door-grill.jpg";

  return config.images.productPlaceholder;
};

// Determine product badge
const getProductBadge = (product: Product): { label: string; color: string } | null => {
  if (product.stock != null && product.stock <= 0) return { label: "Out of Stock", color: "bg-[#A85751] text-white" };
  if (product.isLimited || (product.stock && product.stock > 0 && product.stock <= 3))
    return { label: "Low Stock", color: "bg-[#A85751]/90 text-white" };
  if (product.isBestSeller) return { label: "Bestseller", color: "bg-[#0C3A2E] text-white" };
  if (product.createdAt) {
    const created = new Date(product.createdAt);
    const now = new Date();
    const diffDays = (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays <= 30) return { label: "New", color: "bg-[#D4AF37] text-white" };
  }
  return null;
};

export default function ProductCard({ product, priority = false, onQuickView }: ProductCardProps) {
  const { addToCart, addToWishlist, wishlist, token } = useStore();
  const router = useRouter();
  const productId = product._id || product.id || "";
  const productImg = getProductImage(product);
  const isOutOfStock = (product as any)?.stock <= 0;
  const badge = getProductBadge(product);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!token) {
      toast.error("Please sign in to add items to your cart");
      router.push("/login");
      return;
    }
    if (isOutOfStock) {
      toast.error("This item is currently out of stock", {
        style: { background: "#1A1A1A", color: "#F9F6F0", border: "1px solid #A85751" },
        iconTheme: { primary: "#A85751", secondary: "#F9F6F0" }
      });
      return;
    }
    addToCart({ product: productId, quantity: 1, price: product.price, name: product.name, image: productImg });
    toast.success("Added to cart", {
      style: { background: "#0C3A2E", color: "#F9F6F0", border: "1px solid #2A7D6B" },
      iconTheme: { primary: "#2A7D6B", secondary: "#F9F6F0" }
    });
  };

  const handleAddToWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!token) {
      toast.error("Please sign in to add items to your wishlist");
      router.push("/login");
      return;
    }
    if (wishlist.includes(productId)) {
      toast.error("Already in wishlist");
      return;
    }
    addToWishlist(productId);
    toast.success("Added to wishlist", {
      style: { background: "#0C3A2E", color: "#F9F6F0", border: "1px solid #D4AF37" },
      iconTheme: { primary: "#D4AF37", secondary: "#0C3A2E" }
    });
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) onQuickView(product);
  };

  const [imgSrc, setImgSrc] = React.useState(productImg);
  React.useEffect(() => {
    setImgSrc(productImg);
  }, [productImg]);
  const categoryName = typeof product.category === "object" && product.category ? product.category.name : product.category || "Decor";

  // Material/dimension line
  const materialLine = [product.material, product.dimensions].filter(Boolean).join(" · ") || null;
  const realReviewCount = Number(product.numReviews || 0);
  const realRating = Number(product.rating || 0);
  const hasRealDiscount = typeof product.compareAtPrice === "number" && product.compareAtPrice > product.price;
  const discountPct = hasRealDiscount
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;

  return (
    <div className="group relative bg-white border border-border/60 hover:border-[#0C3A2E]/35 hover:shadow-[0_14px_34px_rgba(12,58,46,0.08)] transition-all duration-300 flex flex-col h-full">
      {/* Product Image Container */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F2EFE9]">
        <Link href={`/products/${product.slug}`} className="block relative w-full h-full">
          <Image
            src={imgSrc}
            alt={`${product.name} - Pavira Signature Decor`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            className="object-cover object-center scale-100 group-hover:scale-[1.04] transition-transform duration-700 ease-out"
            onError={() => {
              if (imgSrc !== config.images.productPlaceholder) {
                setImgSrc(config.images.productPlaceholder);
              }
            }}
          />
        </Link>

        {/* Badge */}
        {badge && (
          <div className="absolute top-3 left-3 z-20 pointer-events-none">
            <span className={`${badge.color} px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase`}>
              {badge.label}
            </span>
          </div>
        )}

        {/* Wishlist Heart */}
        <div className="absolute top-3 right-3 z-20">
          <button
            type="button"
            onClick={handleAddToWishlist}
            title={wishlist.includes(productId) ? "Saved in Wishlist" : "Save to Wishlist"}
            aria-label={wishlist.includes(productId) ? `${product.name} saved in wishlist` : `Save ${product.name} to wishlist`}
            className="bg-white/90 backdrop-blur-sm hover:bg-white text-[#1A1A1A] p-2 transition-colors border border-border/40 shadow-sm"
          >
            <Heart size={15} className={wishlist.includes(productId) ? "fill-[#A85751] stroke-[#A85751]" : "stroke-current"} />
          </button>
        </div>

        {/* Quick View Overlay — visible on hover (desktop), hidden on mobile */}
        {onQuickView && (
          <div className="absolute inset-0 z-10 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 hidden md:flex items-end justify-center pointer-events-none group-hover:pointer-events-auto">
            <button
              type="button"
              onClick={handleQuickView}
              aria-label={`Quick view ${product.name}`}
              className="mb-4 bg-white/95 backdrop-blur-sm text-[#1A1A1A] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-widest opacity-0 group-hover:opacity-100 transform translate-y-3 group-hover:translate-y-0 transition-all duration-300 flex items-center gap-2 border border-border/40 shadow-md hover:bg-white"
            >
              <Eye size={14} />
              Quick View
            </button>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-4 md:p-5 flex flex-col flex-1 justify-between bg-white">
        <div className="space-y-1.5">
          <p className="text-[10px] text-[#0C3A2E]/70 uppercase tracking-[0.22em] font-semibold">
            {categoryName}
          </p>

          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="text-base md:text-lg font-serif text-[#1A1A1A] group-hover:text-[#0C3A2E] transition-colors duration-200 line-clamp-2 min-h-[2.6rem] font-medium leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Material / Dimensions Line */}
          {materialLine && (
            <p className="text-[11px] text-muted-foreground font-light">
              {materialLine}
            </p>
          )}

          {/* Genuine Star Rating — only rendered when real reviews exist */}
          {realReviewCount > 0 && realRating > 0 && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground pt-0.5">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={11}
                    className={i < Math.round(realRating) ? "fill-[#D4AF37] text-[#D4AF37]" : "text-gray-300"}
                  />
                ))}
              </div>
              <span className="text-[10px] text-muted-foreground ml-0.5">
                ({realReviewCount})
              </span>
            </div>
          )}

          {/* Price */}
          <div className="pt-1 flex flex-wrap items-baseline gap-2">
            <span className="text-lg font-sans font-semibold text-[#1A1A1A] tracking-tight">
              ₹{product.price?.toLocaleString("en-IN")}
            </span>
            {hasRealDiscount && (
              <>
                <span className="text-xs text-muted-foreground line-through">
                  ₹{product.compareAtPrice!.toLocaleString("en-IN")}
                </span>
                {discountPct > 0 && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#2A7D6B]">
                    Save {discountPct}%
                  </span>
                )}
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-3 mt-auto space-y-2">
          {/* Mobile: Always visible | Desktop: Show on hover */}
          {isOutOfStock ? (
            <button
              type="button"
              disabled
              className="w-full py-2.5 px-4 text-[11px] font-semibold uppercase tracking-widest bg-[#A85751]/10 text-[#A85751] border border-[#A85751]/30 cursor-not-allowed text-center"
            >
              Out of Stock
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full bg-[#0C3A2E] text-[#F9F6F0] hover:bg-[#092C23] py-2.5 px-4 text-[11px] font-semibold uppercase tracking-widest transition-all flex items-center justify-center gap-2 md:opacity-0 md:group-hover:opacity-100 md:transform md:translate-y-1 md:group-hover:translate-y-0 md:transition-all md:duration-300"
            >
              <ShoppingCart size={13} />
              <span>Add to Cart</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProductSkeleton() {
  return (
    <div className="bg-white border border-border/60 overflow-hidden relative w-full flex flex-col h-full animate-pulse">
      <div className="aspect-[4/5] bg-[#F2EFE9] w-full" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-1/3 bg-[#F2EFE9]" />
        <div className="h-4 w-3/4 bg-[#F2EFE9]" />
        <div className="h-3 w-1/2 bg-[#F2EFE9]" />
        <div className="h-3 w-1/4 bg-[#F2EFE9]" />
        <div className="pt-4 mt-auto">
          <div className="h-10 w-full bg-[#F2EFE9]" />
        </div>
      </div>
    </div>
  );
}
