//src/components/filters/sidebar/CategoryFilter.jsx

import { memo, useMemo, useCallback } from "react";

import useFilterStore from "../../../store/useFilterStore";

import FilterSection from "./FilterSection";

import { PRODUCTS, CATEGORIES } from "../../../data/products";

/**
 * --------------------------------------------------------
 * CategoryFilter
 *
 * Displays every available category together with the
 * number of products belonging to that category.
 *
 * Owns ALL category-specific logic.
 * --------------------------------------------------------
 */

function CategoryFilter() {

    /**
     * Subscribe only to the state we actually need.
     */

    const category = useFilterStore(state => state.category);

    const setFilter = useFilterStore(state => state.setFilter);

    /**
     * --------------------------------------------------------
     * Calculate product counts only once.
     *
     * This avoids filtering PRODUCTS on every render.
     * --------------------------------------------------------
     */

    const categoryCounts = useMemo(() => {

        const counts = {};

        PRODUCTS.forEach(product => {

            counts[product.category] =
                (counts[product.category] ?? 0) + 1;

        });

        return counts;

    }, []);

    /**
     * --------------------------------------------------------
     * Toggle category selection.
     *
     * Clicking the currently selected category clears it.
     * --------------------------------------------------------
     */

    const handleCategoryClick = useCallback((id) => {

        setFilter(
            "category",
            category === id ? null : id
        );

    }, [category, setFilter]);

    return (

        <FilterSection
            title="Categories"
            defaultOpen
        >

            <div className="space-y-2">

                {/* ---------------- All Categories ---------------- */}

                <button

                    type="button"

                    aria-pressed={category === null}

                    onClick={() => setFilter("category", null)}

                    className={`

                        w-full
                        rounded-lg
                        px-3
                        py-2

                        flex
                        justify-between
                        items-center

                        transition-colors

                        ${
                            category === null
                                ? "bg-leaf/10 text-forest font-semibold"
                                : "hover:bg-mist text-forest"
                        }

                    `}

                >

                    <span>All Categories</span>

                    <span
                        className="text-xs opacity-70"
                    >
                        {PRODUCTS.length}
                    </span>

                </button>

                {/* ---------------- Category Buttons ---------------- */}

                {

                    CATEGORIES.map(cat => (

                        <button

                            key={cat.id}

                            type="button"

                            aria-pressed={category === cat.id}

                            onClick={() =>
                                handleCategoryClick(cat.id)
                            }

                            className={`

                                w-full

                                rounded-lg

                                px-3
                                py-2

                                flex
                                justify-between
                                items-center

                                transition-all

                                ${
                                    category === cat.id

                                        ? "bg-leaf/10 text-forest font-semibold"

                                        : "hover:bg-mist text-forest"

                                }

                            `}

                        >

                            <span
                                className="flex items-center gap-2"
                            >

                                <span>

                                    {cat.emoji}

                                </span>

                                <span>

                                    {cat.label}

                                </span>

                            </span>

                            <span
                                className="text-xs opacity-70"
                            >

                                {categoryCounts[cat.id] ?? 0}

                            </span>

                        </button>

                    ))

                }

            </div>

        </FilterSection>

    );

}

export default memo(CategoryFilter);