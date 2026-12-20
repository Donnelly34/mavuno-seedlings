// src/components/product/ProductGrid.jsx

import { motion } from 'framer-motion';

import ProductCard from './ProductCard';
import { ProductCardSkeleton } from '../ui/Skeleton';
import useReducedMotion from '../../hooks/useReducedMotion';

const GRID_CLASSES =
  'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6';

export default function ProductGrid({ products, loading = false }) {
  const prefersReduced = useReducedMotion();

  if (loading) {
    return (
      <div className={GRID_CLASSES}>
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={`skeleton-${i}`} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <motion.div
          animate={prefersReduced ? undefined : { y: [0, -10, 0] }}
          transition={{ repeat: prefersReduced ? 0 : Infinity, duration: 2 }}
          className="text-6xl mb-4"
        >
          🌱
        </motion.div>

        <h3 className="text-xl font-display text-forest font-semibold mb-2">
          No seedlings found
        </h3>

        <p className="text-soil/60 text-sm">
          Try adjusting your filters or search terms.
        </p>
      </div>
    );
  }

  // The card owns its entrance transition. Wrapping every card in another
  // motion element (as before) doubled the animation nodes for no visual gain.
  return (
    <div className={GRID_CLASSES}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
