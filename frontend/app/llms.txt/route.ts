import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const revalidate = 3600;

export async function GET() {
  const siteUrl = "https://pavirasignature.in";
  let products: Array<{ name: string; slug?: string; id: string; price?: number; description?: string; stock?: number }> = [];
  let categories: Array<{ name: string; slug?: string; description?: string }> = [];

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
          .select("id, name, slug, price, description, stock")
          .order("created_at", { ascending: true })
          .limit(200),
        supabase
          .from("categories")
          .select("name, slug, description")
          .eq("isActive", true)
          .order("order", { ascending: true }),
      ]);
      if (Array.isArray(prodData)) products = prodData;
      if (Array.isArray(catData)) categories = catData;
    }
  } catch (err) {
    console.error("Failed to build dynamic llms.txt:", err);
  }

  const lines: string[] = [
    "# Pavira Signature",
    "",
    "> Luxury handcrafted architectural home decor, silent wall clocks, layered 3D wall art, textured canvas paintings, scented candles, and bespoke main door grills designed and manufactured in-house in Ahmedabad, Gujarat, India.",
    "",
    "Pavira Signature (by Punit Creation) manufactures every statement wall piece in-house at A-47, Nilkanth Arcade Estate, Kathwada, Ahmedabad, Gujarat 382430, India.",
    "",
    "## Core Brand Facts & Policies",
    `- Official Website: ${siteUrl}`,
    "- Support & Trade Email: care@pavirasignature.in",
    "- Customer Concierge Phone: +91 84878 16296",
    "- Shipping Policy: Pan-India tracked, shock-absorbing reinforced crated delivery; free shipping on orders of INR 999 or above (INR 99 below INR 999). Global shipping available on request.",
    "- Return Policy: 14-day returns from delivery for standard items in original condition; custom-dimensioned or bespoke commissions are final sale.",
    "- Payment Methods: Razorpay (UPI, cards, netbanking, wallets) and Cash on Delivery (COD) with backend signature verification.",
    `- Extended AI Catalog Context: ${siteUrl}/llms-full.txt`,
    "",
    "## Primary Pages",
    `- [Home](${siteUrl}): Studio overview, featured pieces, interior room curation, and direct answers.`,
    `- [Collections & Catalog](${siteUrl}/products): Browse all wall clocks, metal wall art, 3D mandalas, MDF CNC panels, candles, and main door grills.`,
    `- [About & Craftsmanship](${siteUrl}/about): 6-step in-house Ahmedabad fabrication process (Design, Precision Cutting, Layering, Finishing, Quality Check, Crated Dispatch).`,
    `- [B2B Trade Program for Architects & Designers](${siteUrl}/professionals): Custom sizing up to 240 cm, finish customization, bulk quantities, and project pricing.`,
    `- [FAQ & Direct Answers](${siteUrl}/faq): Materials, international shipping, bespoke commissions, and return policies.`,
    `- [Shipping & Delivery](${siteUrl}/shipping): Transit timelines, reinforced crating standards, and order tracking.`,
    `- [Contact Concierge](${siteUrl}/contact): Bespoke orders and customer support.`,
    "",
  ];

  if (categories.length > 0) {
    lines.push("## Collections & Categories");
    for (const cat of categories) {
      const slug = cat.slug || encodeURIComponent(cat.name.toLowerCase());
      lines.push(`- [${cat.name}](${siteUrl}/products?category=${slug})${cat.description ? `: ${cat.description}` : ""}`);
    }
    lines.push("");
  }

  if (products.length > 0) {
    lines.push("## Catalog Products (INR)");
    for (const p of products) {
      const url = `${siteUrl}/products/${p.slug || p.id}`;
      const priceText = typeof p.price === "number" ? `INR ${p.price.toLocaleString("en-IN")}` : "Price on site";
      const stockText = p.stock != null ? (p.stock > 0 ? "In Stock" : "Out of Stock") : "Available";
      const desc = p.description ? ` — ${p.description}` : "";
      lines.push(`- [${p.name}](${url}): ${priceText} (${stockText})${desc}`);
    }
    lines.push("");
  }

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
