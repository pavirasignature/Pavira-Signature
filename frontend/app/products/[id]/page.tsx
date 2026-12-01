import { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import ProductDetailClient from "./ProductDetailClient";
import PublicLayout from "@/components/layout/PublicLayout";
import { getAbsoluteUrl } from "@/lib/config";

const supabaseUrl =
  process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey =
  process.env.SUPABASE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "";

async function getProduct(idOrSlug: string) {
  if (!supabaseUrl || !supabaseKey || !idOrSlug) return null;
  const supabase = createClient(supabaseUrl, supabaseKey);
  const identifier = decodeURIComponent(idOrSlug).trim();

  // 1. Try finding by slug (exact match)
  let { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", identifier.toLowerCase())
    .maybeSingle();

  // 2. Try finding by ID (UUID or numeric ID)
  if (!data) {
    const res = await supabase
      .from("products")
      .select("*")
      .eq("id", identifier)
      .maybeSingle();
    data = res.data;
  }

  // 3. Try finding by case-insensitive slug match
  if (!data) {
    const res = await supabase
      .from("products")
      .select("*")
      .ilike("slug", identifier)
      .maybeSingle();
    data = res.data;
  }

  // 4. Try finding by name match as fallback
  if (!data) {
    const res = await supabase
      .from("products")
      .select("*")
      .ilike("name", identifier.replace(/-/g, " "))
      .maybeSingle();
    data = res.data;
  }

  if (!data) return null;

  // Populate category if it's an ID
  if (data.category && typeof data.category === "string") {
    const { data: catData } = await supabase
      .from("categories")
      .select("*")
      .eq("id", data.category)
      .maybeSingle();
    if (catData) {
      data.category = catData;
    }
  }

  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const resolvedParams = await Promise.resolve(params);
  const product = await getProduct(resolvedParams?.id);
  if (!product) {
    return {
      title: "Product Details | Pavira Signature",
      description: "Discover luxury handcrafted mandalas and timeless art pieces at Pavira Signature.",
    };
  }

  const title = product.meta_title || `${product.name} | Pavira Signature`;
  const description =
    product.meta_description ||
    product.description?.substring(0, 160) ||
    "Discover luxury handcrafted mandalas and timeless art pieces at Pavira Signature.";
  const url = `https://pavirasignature.in/products/${product.slug || product.id}`;

  let imageUrl = "https://pavirasignature.in/logo.png";
  if (product.images && product.images.length > 0) {
    imageUrl = getAbsoluteUrl(product.images[0].url);
  } else if (product.image) {
    imageUrl = getAbsoluteUrl(product.image);
  }

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      type: "website",
      url,
      siteName: "Pavira Signature",
      images: [
        {
          url: imageUrl,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await Promise.resolve(params);
  const product = await getProduct(resolvedParams?.id);

  if (!product) {
    return (
      <PublicLayout>
        <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center relative overflow-hidden px-4">
          <div className="text-center relative z-10 max-w-md">
            <h1 className="text-3xl font-brand text-[#1A1A1A] mb-4">
              Piece Not Found
            </h1>
            <p className="text-muted-foreground font-light mb-8 text-sm leading-relaxed">
              The piece you are seeking may have been archived or moved into a private collection.
            </p>
            <Link
              href="/products"
              className="inline-block px-8 py-3.5 bg-[#0C3A2E] text-white font-semibold uppercase tracking-widest text-xs transition-colors hover:bg-[#0C3A2E]/90"
            >
              Explore Collection
            </Link>
          </div>
        </main>
      </PublicLayout>
    );
  }

  const url = `https://pavirasignature.in/products/${product.slug || product.id}`;
  const validImages: string[] = [];
  if (Array.isArray(product.images)) {
    for (const img of product.images) {
      const rawUrl = typeof img === "string" ? img : img?.url;
      if (rawUrl && !rawUrl.includes("file://")) {
        validImages.push(getAbsoluteUrl(rawUrl));
      }
    }
  }
  if (validImages.length === 0 && product.image && !product.image.includes("file://")) {
    validImages.push(getAbsoluteUrl(product.image));
  }
  const primaryImageUrl = validImages[0] || "https://pavirasignature.in/logo.png";

  const realReviewCount =
    (Array.isArray(product.reviews) ? product.reviews.length : 0) ||
    Number(product.numReviews || 0);
  const realRating = Number(product.rating || 0);

  const jsonLd: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: validImages.length > 0 ? validImages : primaryImageUrl,
    brand: {
      "@type": "Brand",
      name: "Pavira Signature",
    },
    offers: {
      "@type": "Offer",
      url: url,
      priceCurrency: "INR",
      price: product.price || 0,
      availability:
        (product.stock || 0) > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  if (realReviewCount > 0 && realRating > 0) {
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: realRating,
      reviewCount: realReviewCount,
    };
  }

  const breadcrumbJsonLd = {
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
        name: "Products",
        item: "https://pavirasignature.in/products",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: url,
      },
    ],
  };

  return (
    <PublicLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <main className="min-h-screen bg-background text-foreground relative overflow-hidden">
        <ProductDetailClient product={product} />
      </main>
    </PublicLayout>
  );
}
