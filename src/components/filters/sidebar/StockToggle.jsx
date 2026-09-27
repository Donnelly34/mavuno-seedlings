import { memo, useCallback } from "react";

import { motion } from "framer-motion";

import useFilterStore from "../../../store/useFilterStore";

/**
 * --------------------------------------------------------
 * StockToggle
 *
 * Handles the "In Stock Only" filter.
 * --------------------------------------------------------
 */

function StockToggle() {

    const inStockOnly = useFilterStore(
        state => state.inStockOnly
    );

    const setFilter = useFilterStore(
        state => state.setFilter
    );

    /**
     * ----------------------------------------------------
     * Toggle stock filter.
     * ----------------------------------------------------
     */

    const toggleStock = useCallback(() => {

        setFilter(
            "inStockOnly",
            !inStockOnly
        );

    }, [inStockOnly, setFilter]);

    return (

        <div className="pt-4 mt-4 border-t border-mist">

            <div className="flex items-center justify-between">

                <span className="text-sm font-medium text-forest">
                    In Stock Only
                </span>

                <button
                    type="button"
                    onClick={toggleStock}
                    aria-pressed={inStockOnly}
                    aria-label="Toggle In Stock Only"
                    className={`
                        relative
                        inline-flex
                        h-6
                        w-11
                        items-center
                        rounded-full
                        transition-colors
                        duration-300

                        ${
                            inStockOnly
                                ? "bg-leaf"
                                : "bg-gray-300"
                        }
                    `}
                >

                    <motion.span
                        layout
                        transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 30,
                        }}
                        className="
                            absolute
                            left-1
                            h-4
                            w-4
                            rounded-full
                            bg-white
                            shadow
                        "
                        animate={{
                            x: inStockOnly
                                ? 20
                                : 0,
                        }}
                    />

                </button>

            </div>

        </div>

    );

}

export default memo(StockToggle);