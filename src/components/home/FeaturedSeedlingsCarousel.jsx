import { ChevronLeft, ChevronRight } from 'lucide-react';

import ProductCard from '../product/ProductCard';
import useCarousel from '../../hooks/useCarousel';
import useReducedMotion from '../../hooks/useReducedMotion';

/**
 * Featured Seedlings carousel.
 *
 * Uses native horizontal scroll-snap (touch and pointer friendly) with explicit
 * previous/next controls and keyboard support. No autoplay, no duplicated
 * slides, no fabricated ranking.
 */
export default function FeaturedSeedlingsCarousel({ products }) {
  const prefersReduced = useReducedMotion();
  const { trackRef, canPrev, canNext, scrollByPage, handleKeyDown } =
    useCarousel({ prefersReduced });

  if (!products || products.length === 0) {
    return (
      <p className="rounded-2xl border border-hairline bg-surface p-6 text-sm text-muted">
        Featured seedlings will appear here as the catalogue grows.
      </p>
    );
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured Seedlings"
    >
      <div
        ref={trackRef}
        role="group"
        tabIndex={0}
        aria-label="Featured seedling slides"
        onKeyDown={handleKeyDown}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50"
      >
        {products.map((product, index) => (
          <div
            key={product.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${products.length}`}
            className="w-[78%] flex-none snap-start sm:w-[46%] lg:w-[31%] xl:w-[23%]"
          >
            <ProductCard product={product} variant="featured" />
          </div>
        ))}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">
          Swipe, or focus the strip and use the arrow keys.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            disabled={!canPrev}
            aria-label="Previous featured seedlings"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface text-forest transition-colors hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByPage(1)}
            disabled={!canNext}
            aria-label="Next featured seedlings"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface text-forest transition-colors hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
