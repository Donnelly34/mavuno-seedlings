
// src/hooks/useURLSync.js

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

import useFilterStore from '../store/useFilterStore';

import {
  buildSearchParams,
  paramsAreEqual,
  parseSearchParams,
} from '../components/filters/utils/filterHelpers';

export default function useURLSync() {
  const [searchParams, setSearchParams] = useSearchParams();

  const isHydratingFromUrl = useRef(true);

  const category = useFilterStore((state) => state.category);
  const minPrice = useFilterStore((state) => state.minPrice);
  const maxPrice = useFilterStore((state) => state.maxPrice);
  const zones = useFilterStore((state) => state.zones);
  const tags = useFilterStore((state) => state.tags);
  const inStockOnly = useFilterStore((state) => state.inStockOnly);
  const sortBy = useFilterStore((state) => state.sortBy);
  const searchQuery = useFilterStore((state) => state.searchQuery);

  const hydrateFromUrl = useFilterStore(
    (state) => state.hydrateFromUrl
  );

  /*
   * ----------------------------------------------------------------------
   * URL → Zustand
   *
   * Whenever the URL changes, parse it and hydrate the filter store.
   * ----------------------------------------------------------------------
   */
  useEffect(() => {
    isHydratingFromUrl.current = true;

    const parsedFilters = parseSearchParams(searchParams);

    hydrateFromUrl(parsedFilters);
  }, [searchParams, hydrateFromUrl]);

  /*
   * ----------------------------------------------------------------------
   * Zustand → URL
   *
   * Once URL hydration has completed, filter changes are reflected
   * back into the URL.
   * ----------------------------------------------------------------------
   */
  useEffect(() => {
    /*
     * The first store update is caused by URL hydration.
     *
     * We don't want to immediately write the same values back into
     * the URL.
     */
    if (isHydratingFromUrl.current) {
      isHydratingFromUrl.current = false;
      return;
    }

    const nextParams = buildSearchParams({
      category,
      minPrice,
      maxPrice,
      zones,
      tags,
      inStockOnly,
      sortBy,
      searchQuery,
    });

    const currentParams = Object.fromEntries(
      searchParams.entries()
    );

    /*
     * Only modify the URL when its actual filter representation
     * differs from the Zustand state.
     */
    if (!paramsAreEqual(currentParams, nextParams)) {
      setSearchParams(nextParams, {
        replace: true,
      });
    }
  }, [
    category,
    minPrice,
    maxPrice,
    zones,
    tags,
    inStockOnly,
    sortBy,
    searchQuery,
    searchParams,
    setSearchParams,
  ]);
}

