//

import { create } from 'zustand';

const initialState = {
  category: null,
  minPrice: 0,
  maxPrice: Infinity,
  zones: [],
  tags: [],
  inStockOnly: false,
  sortBy: 'featured',
  searchQuery: '',
};

function updateIfChanged(state, key, value) {
  if (Object.is(state[key], value)) {
    return state;
  }

  return {
    ...state,
    [key]: value,
  };
}

function sameFilterSnapshot(state, next) {
  return (
    state.category === next.category &&
    state.minPrice === next.minPrice &&
    state.maxPrice === next.maxPrice &&
    state.inStockOnly === next.inStockOnly &&
    state.sortBy === next.sortBy &&
    state.searchQuery === next.searchQuery &&
    state.zones.length === next.zones.length &&
    state.zones.every((zone, index) => zone === next.zones[index]) &&
    state.tags.length === next.tags.length &&
    state.tags.every((tag, index) => tag === next.tags[index])
  );
}

function applyFilters(products, filters) {
  let result = products;

  if (filters.category) {
    result = result.filter((product) => product.category === filters.category);
  }

  if (filters.minPrice > 0) {
    result = result.filter((product) => product.price >= filters.minPrice);
  }

  if (filters.maxPrice !== Infinity) {
    result = result.filter((product) => product.price <= filters.maxPrice);
  }

  if (filters.zones.length) {
    result = result.filter((product) =>
      product.climateZones.some((zone) => filters.zones.includes(zone))
    );
  }

  if (filters.tags.length) {
    result = result.filter((product) =>
      product.tags.some((tag) => filters.tags.includes(tag))
    );
  }

  if (filters.inStockOnly) {
    result = result.filter((product) => product.stock > 0);
  }

  if (filters.searchQuery.trim()) {
    const query = filters.searchQuery.trim().toLowerCase();

    result = result.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.botanicalName?.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
    );
  }

  return result;
}

function applySorting(products, sortBy) {
  const sorted = [...products];

  switch (sortBy) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return sorted;
  }
}

const useFilterStore = create((set, get) => ({
  ...initialState,

  setFilter: (key, value) => {
    set((state) => updateIfChanged(state, key, value));
  },

  hydrateFromUrl: (parsed) => {
    set((state) => {
      const next = {
        ...state,
        category: parsed.category ?? null,
        minPrice: parsed.minPrice ?? 0,
        maxPrice: parsed.maxPrice ?? Infinity,
        zones: parsed.zones ?? [],
        tags: parsed.tags ?? [],
        inStockOnly: parsed.inStockOnly ?? false,
        sortBy: parsed.sortBy ?? 'featured',
        searchQuery: parsed.searchQuery ?? '',
      };

      return sameFilterSnapshot(state, next) ? state : next;
    });
  },

  resetFilters: () => {
    set({ ...initialState });
  },

  filteredProducts: (products) => {
    const filters = get();
    return applySorting(applyFilters(products, filters), filters.sortBy);
  },
}));

export default useFilterStore;

/**
 * 
 * 
 * :::SNIPPET FOR COMPARISON PURPOSES ONLY
 * 

import { create } from 'zustand';

/**
 * ============================================================================
 * Initial Filter State
 * ============================================================================


const initialState = {
  category: null,
  minPrice: 0,
  maxPrice: Infinity,

  zones: [],
  tags: [],

  inStockOnly: false,

  sortBy: 'featured',
  searchQuery: '',
};

/**
 * ============================================================================
 * Helper Functions
 * ============================================================================


/**
 * Prevent unnecessary state updates.
 * Returning the previous state prevents needless renders.

function updateIfChanged(state, key, value) {
  if (Object.is(state[key], value)) {
    return state;
  }

  return {
    ...state,
    [key]: value,
  };
}

/**
 * Pure filtering function.
 * Does not mutate incoming arrays.

function applyFilters(products, filters) {
  let result = products;

  if (filters.category) {
    result = result.filter(
      product => product.category === filters.category
    );
  }

  if (filters.minPrice > 0) {
    result = result.filter(
      product => product.price >= filters.minPrice
    );
  }

  if (filters.maxPrice !== Infinity) {
    result = result.filter(
      product => product.price <= filters.maxPrice
    );
  }

  if (filters.zones.length) {
    result = result.filter(product =>
      product.climateZones.some(zone =>
        filters.zones.includes(zone)
      )
    );
  }

  if (filters.tags.length) {
    result = result.filter(product =>
      product.tags.some(tag =>
        filters.tags.includes(tag)
      )
    );
  }

  if (filters.inStockOnly) {
    result = result.filter(
      product => product.stock > 0
    );
  }

  if (filters.searchQuery.trim()) {
    const query = filters.searchQuery.trim().toLowerCase();

    result = result.filter(product =>
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query)
    );
  }

  return result;
}

/**
 * Pure sorting function.

function applySorting(products, sortBy) {
  const sorted = [...products];

  switch (sortBy) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);

    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);

    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating);

    case 'name':
      return sorted.sort((a, b) =>
        a.name.localeCompare(b.name)
      );

    default:
      return sorted;
  }
}

/**
 * ============================================================================
 * Zustand Store
 * ============================================================================


const useFilterStore = create((set, get) => ({
  ...initialState,

  /**
   * Generic state updater.
   * Safe against identical updates.
  
  setFilter: (key, value) => {
    set(state => updateIfChanged(state, key, value));
  },

  /**
   * Restore defaults.
  
  resetFilters: () => {
    set({ ...initialState });
  },

  /**
   * Pure filtering pipeline.
   
  filteredProducts: (products) => {
    const filters = get();

    const filtered = applyFilters(products, filters);

    return applySorting(filtered, filters.sortBy);
  },
}));

export default useFilterStore;

 * 
 * 
 */