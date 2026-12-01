import { Star } from "lucide-react";

// Five stars plus the number. `average` null means no reviews yet.
function RatingStars({ average, count, size = "sm", showCount = true }) {
  if (average === null) {
    return <span className="label">No reviews yet</span>;
  }

  const filled = Math.round(average);
  const stars = [1, 2, 3, 4, 5];

  return (
    <span className={`rating rating--${size}`} aria-label={`Rated ${average} out of 5`}>
      <span className="rating__stars" aria-hidden="true">
        {stars.map((n) => (
          <Star key={n} className={n <= filled ? "rating__star--on" : undefined} />
        ))}
      </span>
      <span className="rating__value">{average.toFixed(1)}</span>
      {showCount && (
        <span className="muted">
          ({count} {count === 1 ? "review" : "reviews"})
        </span>
      )}
    </span>
  );
}

export default RatingStars;
