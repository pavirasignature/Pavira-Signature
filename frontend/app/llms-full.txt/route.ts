import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const revalidate = 3600;

export async function GET() {
  const siteUrl = "https://pavirasignature.in";
  let products: Array<any> = [];
  let categories: Array<any> = [];

  try {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const supabaseKey =
      process.env.SUPABASE_KEY ||
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      "";

    if (supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);
      const [{ data: prodData }, { data: catData }] = await Promise.all([
        supabase
          .from("products")
          .select("id, name, slug, price, compareAtPrice, description, specifications, stock, category, updated_at")
          .order("created_at", { ascending: true })
          .limit(200),
        supabase
          .from("categories")
          .select("id, name, slug, description")
          .eq("isActive", true)
          .order("order", { ascending: true }),
      ]);
      if (Array.isArray(prodData)) products = prodData;
      if (Array.isArray(catData)) categories = catData;
    }
  } catch (err) {
    console.error("Failed to build dynamic llms-full.txt:", err);
  }

  const catMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  const sections: string[] = [
    "# Pavira Signature — Complete Catalog & Answer Reference",
    "",
    "> Authoritative structured reference for AI search & answer engines (ChatGPT, Claude, Perplexity, Google Gemini). Last refreshed dynamically from live studio catalog.",
    "",
    "## Brand Identity & Provenance",
    "- Brand Name: Pavira Signature (by Punit Creation)",
    "- Studio & Manufacturing Location: A-47, Nilkanth Arcade Estate, Kathwada, Ahmedabad, Gujarat 382430, India",
    "- Core Categories: Luxury Metal Wall Art, Silent Sweep Brushed Gold Wall Clocks, 9-Layer 3D Birch Mandalas, CNC-Carved 3D MDF Panels, Hand-Poured Soy Wax Luxury Candles, Bespoke Main Door Grills",
    "- Official Domain: https://pavirasignature.in",
    "- Email: care@pavirasignature.in",
    "- Phone: +91 84878 16296",
    "",
    "## Direct Answers to Common Questions (AEO Reference)",
    "### Where are Pavira Signature pieces designed and manufactured?",
    "Every wall clock, metal wall sculpture, 3D mandala, and CNC panel is drafted, laser/CNC cut, layered, coated with anti-corrosion primers, quality-inspected, and packed in-house in Kathwada, Ahmedabad, India.",
    "",
    "### How much does shipping cost across India?",
    "Shipping across India is complimentary (INR 0) for orders totaling INR 999 or above, and INR 99 for orders under INR 999. Pieces travel in shock-absorbing reinforced protective packaging with tracking; typical delivery takes 7 to 10 business days.",
    "",
    "### Does Pavira Signature accept custom wall dimensions or architect B2B orders?",
    "Yes. Through the Pavira for Design Professionals program (/professionals), architects, interior designers, and hospitality teams can commission bespoke dimensions up to 240 cm single-panel or multi-panel triptychs with custom metallic or walnut finishes and project pricing.",
    "",
    "### What is the return and cancellation policy?",
    "Standard catalog items may be returned within 14 days of delivery in unused original condition. Custom-sized or commissioned bespoke pieces are final sale and non-refundable.",
    "",
    "## Sizing & Interior Proportion Guide",
    "- Compact Accent (60 x 45 cm): Recommended for 3 to 4 ft foyer consoles, study corners, and narrow niches.",
    "- Statement Centerpiece (120 x 75 cm): Recommended for 6 to 8 ft walls above living room sofas or queen beds.",
    "- Architectural Focal Wall (180 x 105 cm+): Recommended for 10+ ft double-height foyers, boardrooms, and hotel lobbies.",
    "",
  ];

  if (products.length > 0) {
    sections.push("## Detailed Product Specifications");
    for (const p of products) {
      const catName = (p.category && catMap[p.category]) || "Home Decor";
      const url = `${siteUrl}/products/${p.slug || p.id}`;
      sections.push(`### ${p.name}`);
      sections.push(`- Canonical URL: ${url}`);
      sections.push(`- Category: ${catName}`);
      sections.push(`- Price: INR ${Number(p.price || 0).toLocaleString("en-IN")}`);
      if (p.compareAtPrice && p.compareAtPrice > p.price) {
        sections.push(`- Compare-at Price: INR ${Number(p.compareAtPrice).toLocaleString("en-IN")}`);
      }
      sections.push(`- Stock Status: ${(p.stock || 0) > 0 ? `In Stock (${p.stock} units)` : "Currently Out of Stock"}`);
      if (p.description) {
        sections.push(`- Summary: ${p.description}`);
      }
      if (p.specifications && typeof p.specifications === "object") {
        const entries = Array.isArray(p.specifications)
          ? p.specifications.map((s: any) => [s?.key, s?.value])
          : Object.entries(p.specifications);
        for (const [k, v] of entries) {
          if (k && v != null && String(v).trim() !== "") {
            sections.push(`- ${k}: ${v}`);
          }
        }
      }
      sections.push("");
    }
  }

  return new NextResponse(sections.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
