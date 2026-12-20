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
      className="max-w-[1440px] mx-auto px-5 py-10 sm:px-8 lg:px-12 lg:py-16"
    >
      <h1 className="sr-only">Shop Seedlings</h1>
      <div className="flex flex-col gap-10 lg:flex-row lg:gap-14">
      <button
type="button"
aria-expanded={mobileFiltersOpen}
aria-controls="mobile-filter-panel"
className="sticky top-20 z-40 -mx-5 mb-4 flex items-center gap-2 border-b border-forest/10 bg-white/90 px-5 py-3 font-medium text-forest shadow-sm backdrop-blur-xl sm:-mx-8 sm:px-8 lg:hidden"
onClick={() => setMobileFiltersOpen((open) => !open)}

>

  <SlidersHorizontal className="h-5 w-5" />
  {mobileFiltersOpen ? 'Hide filters' : 'Filters'}
</button>


        <div className="hidden lg:block lg:w-64 lg:flex-shrink-0">
  <div className="sticky top-24">
    <FilterSidebar />
  </div>
</div>


        <AnimatePresence initial={false}>
          {mobileFiltersOpen && (
            <motion.div
              id="mobile-filter-panel"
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

              <label htmlFor="shop-search" className="sr-only">Search seedlings</label>
              <input
                id="shop-search"
                type="text"
                value={searchQuery}
                onChange={(event) =>
                  setFilter('searchQuery', event.target.value)
                }
                placeholder="Search by name or botanical name..."
                className="w-full rounded-lg border border-soil/20 bg-white py-2.5 pl-10 pr-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/50"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-soil" role="status" aria-live="polite">
                {results.length} seedlings found
              </span>

              <label htmlFor="shop-sort" className="sr-only">Sort seedlings</label>
              <select
                id="shop-sort"
                value={sortBy}
                onChange={(event) => setFilter('sortBy', event.target.value)}
                className="rounded-lg border border-soil/20 bg-white px-3 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-forest/50"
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

          <p className="mb-4 text-xs leading-relaxed text-muted">
            Product images are illustrative until photographs of current
            nursery stock are verified.
          </p>

          <ProductGrid products={results} />
        </div>
      </div>
    </motion.div>
  );
}