import { memo, useCallback } from "react";

import FilterSection from "./FilterSection";

import useFilterStore from "../../../store/useFilterStore";

import { PRODUCTS } from "../../../data/products";

/**
 * --------------------------------------------------------
 * Build a unique list of all climate zones.
 *
 * Executed once when this module loads.
 * --------------------------------------------------------
 */

const CLIMATE_ZONES = [
    ...new Set(
        PRODUCTS.flatMap(product => product.climateZones)
    ),
];

/**
 * --------------------------------------------------------
 * ClimateZoneFilter
 *
 * Handles only climate zone selection.
 * --------------------------------------------------------
 */

function ClimateZoneFilter() {

    const zones = useFilterStore(state => state.zones);

    const setFilter = useFilterStore(state => state.setFilter);

    /**
     * ----------------------------------------------------
     * Toggle a climate zone.
     * ----------------------------------------------------
     */

    const toggleZone = useCallback((zone) => {

        const updatedZones = zones.includes(zone)
            ? zones.filter(item => item !== zone)
            : [...zones, zone];

        setFilter("zones", updatedZones);

    }, [zones, setFilter]);

    return (

        <FilterSection
            title="Climate Zones"
        >

            <div className="space-y-2">

                {CLIMATE_ZONES.map(zone => (

                    <label
                        key={zone}
                        className="
                            flex
                            items-center
                            gap-2
                            cursor-pointer
                            text-sm
                            text-forest
                            hover:text-forest
                            transition-colors
                        "
                    >

                        <input
                            type="checkbox"
                            checked={zones.includes(zone)}
                            onChange={() => toggleZone(zone)}
                            className="
                                rounded
                                border-soil/30
                                text-forest
                                focus:ring-leaf
                            "
                        />

                        <span>
                            {zone}
                        </span>

                    </label>

                ))}

            </div>

        </FilterSection>

    );

}

export default memo(ClimateZoneFilter);