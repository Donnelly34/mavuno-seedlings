import { useState } from 'react';
import { motion } from 'framer-motion';

import { getProductImageUrl } from '../../data/productImages';

function LeafMark({ className = 'h-10 w-10' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M18 3C10 8 2 14 2 18C2 26 10 34 18 34C26 34 34 26 34 18C34 14 26 8 18 3Z"
        fill="currentColor"
        opacity="0.18"
      />
      <path
        d="M18 3C18 3 18 34 18 34"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M18 10C14 10 10 14 10 18"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/**
 * Product photograph with a branded fallback.
 *
 * - Uses only locally bundled assets (see src/data/productImages.js).
 * - Falls back when an asset is absent or fails to load - never a broken icon.
 * - The fallback is deliberate, not a retry loop: one failure switches state.
 */
export default function ProductImage({
  product,
  className = '',
  zoom = false,
  eager = false,
}) {
  const [failed, setFailed] = useState(false);
  const src = getProductImageUrl(product.id);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={`${product.name}: photograph not yet available`}
        className={`flex flex-col items-center justify-center gap-2 bg-accent-muted px-3 text-center text-forest ${className}`}
      >
        <LeafMark />
        <span className="font-display text-sm leading-tight">{product.name}</span>
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
          Photograph pending
        </span>
      </div>
    );
  }

  return (
    <motion.img
      src={src}
      alt={`Illustrative image of ${product.name}`}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      whileHover={zoom ? { scale: 1.08 } : undefined}
      transition={zoom ? { duration: 0.3 } : undefined}
    />
  );
}
