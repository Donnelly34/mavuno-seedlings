import { useMemo } from "react";

import { PRODUCTS } from "../../../data/products";

/**
 * ------------------------------------------------------------------
 * useFilterCounts
 *
 * Computes product counts for every filter category.
 *
 * This hook is intentionally isolated from the UI so that
 * components never need to know HOW counts are calculated.
 *
 * Future:
 * - Can be replaced with API data
 * - Can support server-side filtering
 * - Can cache results
 * - Can support pagination
 * ------------------------------------------------------------------
 */

export default function useFilterCounts(products = PRODUCTS) {

    return useMemo(() => {

        /**
         * ----------------------------------------------------------
         * Category Counts
         * ----------------------------------------------------------
         */

        const categoryCounts = {};

        /**
         * ----------------------------------------------------------
         * Climate Zone Counts
         * ----------------------------------------------------------
         */

        const zoneCounts = {};

        /**
         * ----------------------------------------------------------
         * Tag Counts
         * ----------------------------------------------------------
         */

        const tagCounts = {};

        /**
         * ----------------------------------------------------------
         * General Statistics
         * ----------------------------------------------------------
         */

        let totalProducts = products.length;

        let inStockProducts = 0;

        let minPrice = Infinity;

        let maxPrice = 0;

        /**
         * ----------------------------------------------------------
         * Single Pass
         *
         * Everything is computed in ONE iteration.
         * O(n)
         * ----------------------------------------------------------
         */

        for (const product of products) {

            /**
             * Category
             */

            categoryCounts[product.category] =
                (categoryCounts[product.category] || 0) + 1;

            /**
             * Climate Zones
             */

            product.climateZones.forEach(zone => {

                zoneCounts[zone] =
                    (zoneCounts[zone] || 0) + 1;

            });

            /**
             * Tags
             */

            product.tags.forEach(tag => {

                tagCounts[tag] =
                    (tagCounts[tag] || 0) + 1;

            });

            /**
             * Stock
             */

            if (product.stock > 0) {

                inStockProducts++;

            }

            /**
             * Price Range
             */

            if (product.price < minPrice) {

                minPrice = product.price;

            }

            if (product.price > maxPrice) {

                maxPrice = product.price;

            }

        }

        /**
         * ----------------------------------------------------------
         * Return immutable structure
         * ----------------------------------------------------------
         */

        return {

            totalProducts,

            inStockProducts,

            outOfStockProducts:
                totalProducts - inStockProducts,

            minPrice,

            maxPrice,

            categoryCounts,

            zoneCounts,

            tagCounts,

        };

    }, [products]);

}