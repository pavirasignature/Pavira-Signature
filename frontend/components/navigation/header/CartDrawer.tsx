"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingBag, ArrowRight, Truck, Minus, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/store/useStore";
import { config } from "@/lib/config";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const FREE_SHIPPING_THRESHOLD = 999;

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const cart = useStore((state: any) => state.cart);
  const removeFromCart = useStore((state: any) => state.removeFromCart);
  const updateQuantity = useStore((state: any) => state.updateCartQuantity);

  const subtotal = cart.reduce((total: number, item: any) => total + item.price * item.quantity, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  // Prevent body scroll & bind Escape when open
  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "unset";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-sm z-[100]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 280, damping: 32 }}
            className="fixed top-0 right-0 bottom-0 w-full sm:w-[440px] bg-[#F9F6F0] border-l border-[#0C3A2E]/15 z-[101] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#1A1A1A]/10 bg-white/70">
              <h2 className="text-2xl font-brand text-[#1A1A1A] flex items-center gap-3">
                <ShoppingBag size={20} strokeWidth={1.5} className="text-[#0C3A2E]" />
                <span>Your Collection</span>
                {cart.length > 0 && (
                  <span className="text-xs font-sans font-semibold text-muted-foreground">
                    ({cart.reduce((sum: number, i: any) => sum + (i.quantity || 1), 0)})
                  </span>
                )}
              </h2>
              <button
                type="button"
                aria-label="Close shopping bag"
                onClick={onClose}
                className="p-1.5 text-muted-foreground hover:text-[#0C3A2E] hover:bg-[#0C3A2E]/5 transition-colors"
              >
                <X size={22} strokeWidth={1.5} />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {cart.length > 0 && (
              <div className="px-6 py-3 bg-[#F2EFE9] border-b border-[#1A1A1A]/10">
                <div className="flex items-center gap-2 text-[11px] font-medium text-[#1A1A1A]/80 mb-2">
                  <Truck size={14} className="text-[#0C3A2E] shrink-0" />
                  {remainingForFreeShipping > 0 ? (
                    <span>
                      Add{" "}
                      <strong className="text-[#0C3A2E]">
                        ₹{remainingForFreeShipping.toLocaleString("en-IN")}
                      </strong>{" "}
                      more for complimentary shipping
                    </span>
                  ) : (
                    <span className="text-[#0C3A2E] font-semibold">
                      Complimentary Pan-India shipping unlocked
                    </span>
                  )}
                </div>
                <div className="w-full h-1 bg-[#1A1A1A]/10 overflow-hidden">
                  <div
                    className="h-full bg-[#0C3A2E] transition-all duration-300"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4">
                  <ShoppingBag size={52} strokeWidth={1} className="text-[#1A1A1A]/25 mb-4" />
                  <p className="text-2xl font-brand text-[#1A1A1A] mb-1">Your bag is empty</p>
                  <p className="text-xs text-muted-foreground mb-6">
                    Explore handcrafted wall clocks, metal art, and bespoke accents.
                  </p>
                  <Link
                    href="/products"
                    onClick={onClose}
                    className="bg-[#0C3A2E] text-[#F9F6F0] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] hover:bg-[#092C23] transition-colors"
                  >
                    Explore Collections
                  </Link>
                </div>
              ) : (
                cart.map((item: any) => (
                  <motion.div
                    key={item.product}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="flex gap-4 bg-white p-3.5 border border-[#1A1A1A]/10 hover:border-[#0C3A2E]/30 transition-colors"
                  >
                    <Link
                      href={`/products/${item.slug || item.product}`}
                      onClick={onClose}
                      className="relative w-20 h-24 overflow-hidden bg-[#F2EFE9] border border-[#1A1A1A]/10 flex-shrink-0"
                    >
                      <Image
                        src={item.image || config.images.productPlaceholder}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="flex flex-col flex-1 justify-between py-0.5 min-w-0">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <Link
                            href={`/products/${item.slug || item.product}`}
                            onClick={onClose}
                            className="font-serif text-[#1A1A1A] hover:text-[#0C3A2E] text-base leading-snug line-clamp-2 transition-colors"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            aria-label={`Remove ${item.name} from bag`}
                            onClick={() => removeFromCart(item.product)}
                            className="text-muted-foreground hover:text-[#A85751] transition-colors shrink-0 p-0.5"
                          >
                            <X size={15} />
                          </button>
                        </div>
                        <p className="text-[#1A1A1A] font-semibold text-sm mt-1">
                          ₹{item.price.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#1A1A1A]/15 bg-[#F9F6F0]">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            onClick={() => updateQuantity(item.product, Math.max(1, item.quantity - 1))}
                            className="px-2.5 py-1.5 text-[#1A1A1A]/70 hover:text-[#0C3A2E] hover:bg-white transition-colors"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="px-3 py-1 text-[#1A1A1A] text-xs font-semibold min-w-[30px] text-center border-x border-[#1A1A1A]/10">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() =>
                              updateQuantity(
                                item.product,
                                Math.min(item.stock || 999, item.quantity + 1)
                              )
                            }
                            className="px-2.5 py-1.5 text-[#1A1A1A]/70 hover:text-[#0C3A2E] hover:bg-white transition-colors"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <span className="text-xs font-semibold text-[#0C3A2E]">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer / Checkout */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-[#1A1A1A]/10 bg-white space-y-3">
                <div className="flex justify-between items-center pb-1">
                  <span className="text-muted-foreground text-xs uppercase tracking-[0.18em] font-semibold">
                    Subtotal
                  </span>
                  <span className="text-2xl font-brand text-[#1A1A1A]">
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <Link
                  href="/checkout"
                  onClick={onClose}
                  className="w-full flex items-center justify-center gap-3 bg-[#0C3A2E] text-[#F9F6F0] py-3.5 font-semibold uppercase tracking-[0.2em] text-xs hover:bg-[#092C23] transition-colors"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight size={15} />
                </Link>
                <Link
                  href="/cart"
                  onClick={onClose}
                  className="w-full flex items-center justify-center border border-[#1A1A1A]/20 text-[#1A1A1A] py-2.5 font-semibold uppercase tracking-[0.18em] text-[11px] hover:border-[#0C3A2E] hover:text-[#0C3A2E] transition-colors"
                >
                  View Full Bag
                </Link>
                <p className="text-center text-[10px] text-muted-foreground pt-1 tracking-wider">
                  Free Pan-India delivery above ₹999 · Taxes included
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
