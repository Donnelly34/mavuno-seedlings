import { useState } from 'react';

import useFilterStore from '../../store/useFilterStore';

import { hasActiveFilters } from './utils/filterHelpers';

import CategoryFilter from './sidebar/CategoryFilter';
import PriceFilter from './sidebar/PriceFilter';
import ClimateZoneFilter from './sidebar/ClimateZoneFilter';
import TagFilter from './sidebar/TagFilter';
import StockToggle from './sidebar/StockToggle';

export default function FilterSidebar() {
  const resetFilters = useFilterStore((state) => state.resetFilters);

  const filters = useFilterStore((state) => ({
    category: state.category,
    minPrice: state.minPrice,
    maxPrice: state.maxPrice,
    zones: state.zones,
    tags: state.tags,
    inStockOnly: state.inStockOnly,
  }));

  const [openSections, setOpenSections] = useState({
    categories: true,
    price: true,
    zones: false,
    tags: false,
  });

  const toggleSection = (section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <aside className="w-full md:w-64 flex-shrink-0">
      <div className="rounded-2xl border border-white/60 bg-white/85 p-5 shadow-[0_12px_36px_rgba(0,60,30,0.08)] backdrop-blur-xl">


        {/* Header */}

        <div className="flex items-center justify-between mb-5">

          <h3 className="font-display text-lg font-semibold text-forest">
            Filters
          </h3>

          {hasActiveFilters(filters) && (
            <button
              onClick={resetFilters}
              className="text-xs text-clay hover:underline font-medium"
            >
              Clear all
            </button>
          )}

        </div>

        {/* Category */}

        <CategoryFilter
          isOpen={openSections.categories}
          onToggle={() => toggleSection('categories')}
        />

        {/* Price */}

        <PriceFilter
          isOpen={openSections.price}
          onToggle={() => toggleSection('price')}
        />

        {/* Climate */}

        <ClimateZoneFilter
          isOpen={openSections.zones}
          onToggle={() => toggleSection('zones')}
        />

        {/* Tags */}

        <TagFilter
          isOpen={openSections.tags}
          onToggle={() => toggleSection('tags')}
        />

        {/* Stock */}

        <StockToggle />

      </div>
    </aside>
  );
}