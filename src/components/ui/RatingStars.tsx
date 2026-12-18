type RatingStarsProps = {
  /** Score from 0 to 5. Pass null when there are no reviews yet. */
  rating: number | null;
  size?: "sm" | "md";
};

/**
 * Shows a star rating. Screen readers hear "4.5 out of 5 stars"
 * instead of five separate star icons.
 */
export function RatingStars({ rating, size = "sm" }: RatingStarsProps) {
  const starSize = size === "sm" ? "size-4" : "size-5";

  if (rating === null) {
    return <span className="text-sm text-slate-600">No reviews yet</span>;
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex">
        {[1, 2, 3, 4, 5].map((star) => {
          // How much of this star is filled: 0, part, or 1.
          const fill = Math.max(0, Math.min(1, rating - (star - 1)));
          return (
            <span key={star} className={`relative ${starSize}`} aria-hidden="true">
              <StarIcon className={`absolute inset-0 ${starSize} text-slate-300`} />
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <StarIcon className={`${starSize} text-amber-500`} />
              </span>
            </span>
          );
        })}
      </span>
      <span className="text-sm font-semibold text-slate-900" aria-hidden="true">
        {rating.toFixed(1)}
      </span>
    </span>
  );
}

function StarIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
    </svg>
  );
}
