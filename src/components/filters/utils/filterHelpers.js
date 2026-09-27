export function toggleArrayValue(array, value) {
  return array.includes(value)
    ? array.filter((item) => item !== value)
    : [...array, value];
}

export function hasActiveFilters(filters) {
  return (
    !!filters.category ||
    filters.minPrice > 0 ||
    filters.maxPrice < Infinity ||
    filters.zones.length > 0 ||
    filters.tags.length > 0 ||
    filters.inStockOnly
  );
}

export function activeFilterCount(filters) {
  let count = 0;

  if (filters.category) count++;
  if (filters.minPrice > 0) count++;
  if (filters.maxPrice < Infinity) count++;
  count += filters.zones.length;
  count += filters.tags.length;
  if (filters.inStockOnly) count++;

  return count;
}

export function parseSearchParams(searchParams) {
  const zonesParam = searchParams.get('zones');
  const tagsParam = searchParams.get('tags');
  const minPriceParam = searchParams.get('minPrice');
  const maxPriceParam = searchParams.get('maxPrice');

  return {
    category: searchParams.get('category') || null,
    minPrice: minPriceParam ? Number(minPriceParam) : 0,
    maxPrice: maxPriceParam ? Number(maxPriceParam) : Infinity,
    zones: zonesParam ? zonesParam.split(',').filter(Boolean) : [],
    tags: tagsParam ? tagsParam.split(',').filter(Boolean) : [],
    inStockOnly: searchParams.get('inStock') === '1',
    sortBy: searchParams.get('sort') || 'featured',
    searchQuery: searchParams.get('search') || '',
  };
}

export function buildSearchParams(filters) {
  const params = {};

  if (filters.category) {
    params.category = filters.category;
  }

  if (filters.minPrice > 0) {
    params.minPrice = String(filters.minPrice);
  }

  if (filters.maxPrice !== Infinity && Number.isFinite(filters.maxPrice)) {
    params.maxPrice = String(filters.maxPrice);
  }

  if (filters.zones.length) {
    params.zones = [...filters.zones].sort().join(',');
  }

  if (filters.tags.length) {
    params.tags = [...filters.tags].sort().join(',');
  }

  if (filters.inStockOnly) {
    params.inStock = '1';
  }

  if (filters.sortBy && filters.sortBy !== 'featured') {
    params.sort = filters.sortBy;
  }

  if (filters.searchQuery.trim()) {
    params.search = filters.searchQuery.trim();
  }

  return params;
}

export function paramsAreEqual(a, b) {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);

  if (keysA.length !== keysB.length) {
    return false;
  }

  return keysA.every((key) => a[key] === b[key]);
}