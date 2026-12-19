import { memo, useCallback } from "react";

import FilterSection from "./FilterSection";

import useFilterStore from "../../../store/useFilterStore";

import { PRODUCTS } from "../../../data/products";

/**
 * ---------------------------------------------------------
 * Product price boundaries.
 *
 * These are derived once from the product catalogue.
 * ---------------------------------------------------------
 */

const MAX_PRODUCT_PRICE = Math.max(
    ...PRODUCTS.map(product => product.price)
);

/**
 * ---------------------------------------------------------
 * PriceFilter
 *
 * Responsibilities:
 *
 * • Display minimum price input
 * • Display maximum price input
 * • Synchronize with Zustand
 * • Prevent invalid values
 *
 * Nothing else.
 * ---------------------------------------------------------
 */

function PriceFilter() {

    const minPrice = useFilterStore(state => state.minPrice);

    const maxPrice = useFilterStore(state => state.maxPrice);

    const setFilter = useFilterStore(state => state.setFilter);

    /**
     * ------------------------------------------
     * Minimum Price
     * ------------------------------------------
     */

    const handleMinimumChange = useCallback((event) => {

        const value =
            Number(event.target.value) || 0;

        setFilter("minPrice", value);

    }, [setFilter]);

    /**
     * ------------------------------------------
     * Maximum Price
     * ------------------------------------------
     */

    const handleMaximumChange = useCallback((event) => {

        const value =
            event.target.value === ""
                ? Infinity
                : Number(event.target.value);

        setFilter("maxPrice", value);

    }, [setFilter]);

    return (

        <FilterSection
            title="Price (KES)"
            defaultOpen
        >

            <div className="flex items-center gap-3">

                {/* Minimum */}

                <input

                    type="number"

                    min={0}

                    max={MAX_PRODUCT_PRICE}

                    value={minPrice}

                    onChange={handleMinimumChange}

                    placeholder="Min"

                    aria-label="Minimum price"

                    className="
                        w-full
                        rounded-lg
                        border
                        border-soil/20
                        px-3
                        py-2
                        text-sm
                        focus:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-forest/50
                    "

                />

                <span className="text-soil/40">

                    —

                </span>

                {/* Maximum */}

                <input

                    type="number"

                    min={0}

                    max={MAX_PRODUCT_PRICE}

                    value={
                        maxPrice === Infinity
                            ? ""
                            : maxPrice
                    }

                    onChange={handleMaximumChange}

                    placeholder="Max"

                    aria-label="Maximum price"

                    className="
                        w-full
                        rounded-lg
                        border
                        border-soil/20
                        px-3
                        py-2
                        text-sm
                        focus:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-forest/50
                    "

                />

            </div>

        </FilterSection>

    );

}

export default memo(PriceFilter);