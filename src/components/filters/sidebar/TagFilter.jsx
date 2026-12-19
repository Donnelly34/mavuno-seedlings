import { memo, useCallback } from "react";

import FilterSection from "./FilterSection";

import useFilterStore from "../../../store/useFilterStore";

import { PRODUCTS } from "../../../data/products";

/**
 * --------------------------------------------------------
 * Build a unique list of product tags.
 *
 * Computed once when this module loads.
 * --------------------------------------------------------
 */

const PRODUCT_TAGS = [
    ...new Set(
        PRODUCTS.flatMap(product => product.tags)
    ),
];

/**
 * --------------------------------------------------------
 * TagFilter
 *
 * Handles product tag selection.
 * --------------------------------------------------------
 */

function TagFilter() {

    const tags = useFilterStore(state => state.tags);

    const setFilter = useFilterStore(state => state.setFilter);

    /**
     * ----------------------------------------------------
     * Toggle a product tag.
     * ----------------------------------------------------
     */

    const toggleTag = useCallback((tag) => {

        const updatedTags = tags.includes(tag)
            ? tags.filter(item => item !== tag)
            : [...tags, tag];

        setFilter("tags", updatedTags);

    }, [tags, setFilter]);

    return (

        <FilterSection
            title="Tags"
        >

            <div className="flex flex-wrap gap-2">

                {PRODUCT_TAGS.map(tag => {

                    const selected = tags.includes(tag);

                    return (

                        <button
                            key={tag}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleTag(tag)}
                            className={`
                                px-3
                                py-1
                                rounded-full
                                text-xs
                                font-medium
                                border
                                transition-all
                                duration-200

                                ${
                                    selected
                                        ? "bg-leaf text-white border-leaf shadow-sm"
                                        : "bg-white text-soil border-soil/20 hover:text-forest"
                                }
                            `}
                        >
                            {tag}
                        </button>

                    );

                })}

            </div>

        </FilterSection>

    );

}

export default memo(TagFilter);