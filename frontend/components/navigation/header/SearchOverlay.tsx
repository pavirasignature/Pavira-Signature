"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SearchOverlay() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/products?search=${encodeURIComponent(query.trim())}`);
      setIsOpen(false);
      setQuery("");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Search collections"
        className="relative p-2 text-foreground/90 hover:text-[#0C3A2E] transition group flex items-center justify-center"
      >
        <Search size={22} strokeWidth={1.5} />
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-[1px] bg-[#D4AF37] group-hover:w-full transition-all duration-300"></span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Search Pavira Signature catalog"
            className="fixed inset-0 z-[200] flex items-start justify-center pt-28 px-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-[#F9F6F0]/40 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ y: -32, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -24, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative w-full max-w-3xl rounded-2xl bg-[#F9F6F0] border border-[#0C3A2E]/20 shadow-2xl overflow-hidden"
            >
              <form onSubmit={handleSearch} className="flex items-center p-2 md:p-4">
                <div className="pl-4 md:pl-6 pr-3 md:pr-4 text-[#0C3A2E]">
                  <Search className="w-5 h-5 md:w-6 md:h-6" strokeWidth={1.5} />
                </div>
                <label htmlFor="search-input" className="sr-only">Search</label>
                <input
                  id="search-input"
                  name="search"
                  aria-label="Search products"
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search wall clocks, metal art, panels..."
                  className="flex-1 min-w-0 bg-transparent border-none outline-none text-lg md:text-3xl font-serif text-[#1A1A1A] placeholder:text-[#1A1A1A]/35 py-4 md:py-5"
                />
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close search"
                  className="pr-4 pl-3 py-4 md:p-5 text-muted-foreground hover:text-[#0C3A2E] transition-colors shrink-0"
                >
                  <X className="w-5 h-5 md:w-6 md:h-6" strokeWidth={1.5} />
                </button>
              </form>
              <div className="bg-[#F2EFE9] px-6 py-4 border-t border-[#1A1A1A]/10 flex flex-wrap gap-4 items-center justify-center">
                <span className="text-[11px] text-[#0C3A2E] uppercase tracking-[0.2em] font-bold">Popular Searches:</span>
                <div className="flex flex-wrap gap-3">
                  {["Mandala", "Metal Wall Art", "Wall Clock", "Gold"].map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        router.push(`/products?search=${encodeURIComponent(term)}`);
                        setIsOpen(false);
                      }}
                      className="text-xs px-3 py-1 bg-white border border-[#1A1A1A]/10 text-[#1A1A1A]/80 hover:border-[#0C3A2E] hover:text-[#0C3A2E] transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
