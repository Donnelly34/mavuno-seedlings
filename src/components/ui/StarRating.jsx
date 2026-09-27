// src/components/ui/StarRating.jsx
import { Star, StarHalf } from 'lucide-react';

const GOLD = '#D4A853';

export default function StarRating({ rating, className = '' }) {
  const stars = Array.from({ length: 5 }, (_, i) => {
    const starValue = i + 1;
    if (rating >= starValue) {
      return <Star key={i} fill={GOLD} color={GOLD} className="h-4 w-4" />;
    } else if (rating >= starValue - 0.5) {
      return <StarHalf key={i} fill={GOLD} color={GOLD} className="h-4 w-4" />;
    } else {
      return <Star key={i} color={GOLD} className="h-4 w-4" />;
    }
  });

  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`Rating: ${rating} out of 5`}>
      {stars}
    </span>
  );
}