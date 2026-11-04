// src/components/product/ProductGrid.jsx

import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from './productCard';
import { ProductCardSkeleton } from '../ui/Skeleton';
import useReducedMotion from '../../hooks/useReducedMotion';

export default function ProductGrid({ products, loading = false }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      layout={!prefersReduced}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
    >
      <AnimatePresence initial={false}>
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <motion.div
              key={`skeleton-${i}`}
              layout={!prefersReduced}
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? false : { opacity: 0 }}
            >
              <ProductCardSkeleton />
            </motion.div>
          ))
        ) : products.length === 0 ? (
          <motion.div
            key="empty"
            layout={!prefersReduced}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? false : { opacity: 0 }}
            className="col-span-full flex flex-col items-center justify-center py-20"
          >
            <motion.div
              animate={
                prefersReduced
                  ? undefined
                  : { y: [0, -10, 0] }
              }
              transition={{
                repeat: Infinity,
                duration: 2
              }}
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
          </motion.div>
        ) : (
          products.map((product) => (
            <motion.div
              key={product.id}
              layout={!prefersReduced}
              initial={
                prefersReduced
                  ? false
                  : { opacity: 0, scale: 0.9 }
              }
              animate={{
                opacity: 1,
                scale: 1
              }}
              exit={
                prefersReduced
                  ? false
                  : { opacity: 0, scale: 0.9 }
              }
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 25
              }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))
        )}
      </AnimatePresence>
    </motion.div>
  );
}