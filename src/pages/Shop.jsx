import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal } from 'lucide-react';

import useFilterStore from '../store/useFilterStore';
import ProductGrid from '../components/product/ProductGrid';
import FilterSidebar from '../components/filters/FilterSidebar';
import ActiveFilterChips from '../components/filters/ActiveFilterChips';
import useURLSync from '../hooks/useURLSync';

import usePageTransition from '../hooks/usePageTransition';
import useReducedMotion from '../hooks/useReducedMotion';

import { PRODUCTS } from '../data/products';

export default function Shop() {
  const prefersReduced = useReducedMotion();
  const pageTransition = usePageTransition();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useURLSync();

  const searchQuery = useFilterStore((state) => state.searchQuery);
  const sortBy = useFilterStore((state) => state.sortBy);
  const setFilter = useFilterStore((state) => state.setFilter);
  const filteredProducts = useFilterStore((state) => state.filteredProducts);

  const results = filteredProducts(PRODUCTS);

  return (
    <motion.div
      {...pageTransition}
      className="max-w-7xl mx-auto px-4 py-8 lg:py-12"
    >
      <div className="flex flex-col lg:flex-row gap-8">
        <button
          type="button"
          className="lg:hidden mb-2 flex items-center gap-2 font-medium text-forest"
          onClick={() => setMobileFiltersOpen((open) => !open)}
        >
          <SlidersHorizontal className="h-5 w-5" />
          Filters
        </button>

        <div className="hidden lg:block">
          <FilterSidebar />
        </div>

        <AnimatePresence initial={false}>
          {mobileFiltersOpen && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReduced ? false : { opacity: 0, height: 0 }}
              className="overflow-hidden lg:hidden"
            >
              <FilterSidebar />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="relative max-w-md flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soil/50" />

              <input
                type="text"
                value={searchQuery}
                onChange={(event) =>
                  setFilter('searchQuery', event.target.value)
                }
                placeholder="Search by name or botanical name..."
                className="w-full rounded-lg border border-soil/20 bg-white py-2.5 pl-10 pr-4 focus:border-leaf focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-soil">
                {results.length} seedlings found
              </span>

              <select
                value={sortBy}
                onChange={(event) => setFilter('sortBy', event.target.value)}
                className="rounded-lg border border-soil/20 bg-white px-3 py-2.5 text-sm"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="name">Name A-Z</option>
              </select>
            </div>
          </div>

          <ActiveFilterChips />

          <ProductGrid products={results} />
        </div>
      </div>
    </motion.div>
  );
}