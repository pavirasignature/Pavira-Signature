"use client";

import { Star, ShieldCheck, CheckCircle2, MessageSquare } from "lucide-react";

interface Review {
  _id?: string;
  id?: string;
  name?: string;
  author?: string;
  user?: { name?: string; firstName?: string };
  rating: number;
  createdAt?: string;
  date?: string;
  title?: string;
  comment: string;
  verified?: boolean;
}

interface ProductReviewsProps {
  reviews?: Review[];
  rating?: number;
  numReviews?: number;
}

export default function ProductReviews({
  reviews = [],
  rating = 0,
  numReviews = 0,
}: ProductReviewsProps) {
  const validReviews = Array.isArray(reviews) ? reviews : [];
  const reviewCount = validReviews.length || numReviews || 0;
  const averageRating =
    validReviews.length > 0
      ? validReviews.reduce((acc, r) => acc + Number(r.rating || 0), 0) /
        validReviews.length
      : Number(rating || 0);

  return (
    <section
      aria-label="Client Reviews"
      className="mt-20 border-t border-[#1A1A1A]/10 pt-16"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 pb-8 border-b border-[#1A1A1A]/10">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold block mb-2">
            Collector Feedback
          </span>
          <h2 className="text-2xl md:text-3xl font-brand text-[#1A1A1A]">
            Client Reviews & Ratings
          </h2>
        </div>

        {reviewCount > 0 && averageRating > 0 ? (
          <div className="flex items-center gap-4 mt-4 md:mt-0 bg-[#F4F1EA] px-6 py-4 rounded-xl">
            <div className="text-3xl font-brand text-[#1A1A1A]">
              {averageRating.toFixed(1)}
            </div>
            <div>
              <div className="flex items-center gap-1 text-[#D4AF37]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={15}
                    className={
                      i < Math.round(averageRating)
                        ? "fill-[#D4AF37] text-[#D4AF37]"
                        : "text-gray-300"
                    }
                  />
                ))}
              </div>
              <span className="text-xs text-muted-foreground block mt-1">
                Based on {reviewCount}{" "}
                {reviewCount === 1 ? "verified review" : "verified reviews"}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 mt-4 md:mt-0 bg-[#F4F1EA] px-5 py-3 rounded-xl text-xs text-[#0C3A2E] font-medium">
            <ShieldCheck size={16} className="text-[#D4AF37]" />
            <span>Every review is linked to a verified order</span>
          </div>
        )}
      </div>

      {validReviews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {validReviews.map((review, idx) => {
            const reviewerName =
              review.author ||
              review.name ||
              review.user?.name ||
              review.user?.firstName ||
              "Verified Collector";
            const reviewDate =
              review.date ||
              (review.createdAt
                ? new Date(review.createdAt).toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })
                : "");

            return (
              <div
                key={review._id || review.id || idx}
                className="bg-white border border-[#1A1A1A]/10 p-6 rounded-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1 text-[#D4AF37]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={13}
                          className={
                            i < Math.round(review.rating || 5)
                              ? "fill-[#D4AF37] text-[#D4AF37]"
                              : "text-gray-300"
                          }
                        />
                      ))}
                    </div>
                    {reviewDate && (
                      <span className="text-xs text-muted-foreground">
                        {reviewDate}
                      </span>
                    )}
                  </div>
                  {review.title && (
                    <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2">
                      {review.title}
                    </h3>
                  )}
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {review.comment}
                  </p>
                </div>

                <div className="flex items-center gap-2 mt-6 pt-4 border-t border-[#1A1A1A]/5 text-xs">
                  <span className="font-medium text-[#1A1A1A]">
                    {reviewerName}
                  </span>
                  {review.verified !== false && (
                    <span className="inline-flex items-center gap-1 text-[#0C3A2E] bg-[#0C3A2E]/5 px-2 py-0.5 rounded text-[10px] font-semibold">
                      <CheckCircle2 size={10} />
                      <span>Verified Collector</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-[#1A1A1A]/10 rounded-xl p-10 text-center max-w-2xl mx-auto">
          <MessageSquare
            size={28}
            strokeWidth={1.3}
            className="mx-auto mb-3 text-[#0C3A2E]/50"
          />
          <h3 className="text-base font-serif font-medium text-[#1A1A1A] mb-1.5">
            No Client Reviews Yet
          </h3>
          <p className="text-xs text-muted-foreground font-light leading-relaxed">
            This signature piece has no published reviews yet. Only verified
            collectors who have received their order can submit feedback.
          </p>
        </div>
      )}
    </section>
  );
}
