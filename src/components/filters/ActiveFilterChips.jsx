// src/components/filters/ActiveFilterChips.jsx
import { memo, useMemo, useCallback } from "react";

import { motion, AnimatePresence } from "framer-motion";

import { X } from "lucide-react";

import useFilterStore from "../../store/useFilterStore";
import useReducedMotion from "../../hooks/useReducedMotion";

import { CATEGORIES } from "../../data/products";

/**
 * --------------------------------------------------------
 * ActiveFilterChips
 *
 * Pure derived UI.
 *
 * Converts Zustand filter state into chip objects.
 * --------------------------------------------------------
 */

function ActiveFilterChips() {

    const prefersReduced = useReducedMotion();

    const {

        category,

        minPrice,

        maxPrice,

        zones,

        tags,

        inStockOnly,

        setFilter,

    } = useFilterStore();

    /**
     * --------------------------------------------------------
     * Build chip objects.
     *
     * This is the ONLY place that understands
     * how application state maps to UI.
     * --------------------------------------------------------
     */

    const chips = useMemo(() => {

        const list = [];

        if (category) {

            const currentCategory = CATEGORIES.find(
                item => item.id === category
            );

            list.push({

                key: "category",

                label: `${currentCategory?.emoji ?? ""} ${currentCategory?.label ?? category}`,

                remove() {

                    setFilter("category", null);

                }

            });

        }

        if (minPrice > 0) {

            list.push({

                key: "min-price",

                label: `Min KES ${minPrice}`,

                remove() {

                    setFilter("minPrice", 0);

                }

            });

        }

        if (maxPrice < Infinity) {

            list.push({

                key: "max-price",

                label: `Max KES ${maxPrice}`,

                remove() {

                    setFilter("maxPrice", Infinity);

                }

            });

        }

        zones.forEach(zone => {

            list.push({

                key: `zone-${zone}`,

                label: zone,

                remove() {

                    setFilter(

                        "zones",

                        zones.filter(z => z !== zone)

                    );

                }

            });

        });

        tags.forEach(tag => {

            list.push({

                key: `tag-${tag}`,

                label: tag,

                remove() {

                    setFilter(

                        "tags",

                        tags.filter(t => t !== tag)

                    );

                }

            });

        });

        if (inStockOnly) {

            list.push({

                key: "stock",

                label: "In Stock",

                remove() {

                    setFilter(

                        "inStockOnly",

                        false

                    );

                }

            });

        }

        return list;

    }, [

        category,

        minPrice,

        maxPrice,

        zones,

        tags,

        inStockOnly,

        setFilter

    ]);

    /**
     * --------------------------------------------------------
     * Remove a chip.
     * --------------------------------------------------------
     */

    const removeChip = useCallback(

        chip => chip.remove(),

        []

    );

    if (chips.length === 0) {

        return null;

    }

    return (

        <div className="flex flex-wrap gap-2 mb-6">

            <AnimatePresence>

                {

                    chips.map(chip => (

                        <motion.button

                            key={chip.key}

                            layout={!prefersReduced}

                            initial={{

                                opacity: 0,

                                scale: .85,

                                y: -8

                            }}

                            animate={{

                                opacity: 1,

                                scale: 1,

                                y: 0

                            }}

                            exit={{

                                opacity: 0,

                                scale: .85,

                                y: -8

                            }}

                            transition={{

                                duration: prefersReduced ? 0 : .2

                            }}

                            onClick={() => removeChip(chip)}

                            className="inline-flex items-center gap-2 rounded-full bg-leaf/10 px-3 py-1 text-xs font-medium text-forest hover:bg-leaf/20 transition-colors"

                        >

                            <span>

                                {chip.label}

                            </span>

                            <X className="h-3 w-3"/>

                        </motion.button>

                    ))

                }

            </AnimatePresence>

        </div>

    );

}

export default memo(ActiveFilterChips);