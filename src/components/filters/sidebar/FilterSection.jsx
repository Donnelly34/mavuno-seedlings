import { useState, memo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import useReducedMotion from "../../../hooks/useReducedMotion";

/**
 * ------------------------------------------------------------------
 * FilterSection
 *
 * Generic collapsible section used throughout the sidebar.
 *
 * Responsibilities:
 * • Render section header
 * • Manage expand/collapse state
 * • Animate content
 * • Provide consistent spacing
 *
 * This component intentionally knows NOTHING about filtering.
 * ------------------------------------------------------------------
 */

function FilterSection({

    title,

    children,

    defaultOpen = false,

    className = ""

}) {

    const prefersReduced = useReducedMotion();

    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (

        <section
            className={`border-b border-mist last:border-0 pb-4 mb-4 ${className}`}
        >

            {/* ------------------------------------------------ */}
            {/* Header                                           */}
            {/* ------------------------------------------------ */}

            <button
                type="button"
                onClick={() => setIsOpen(prev => !prev)}
                className="
                    flex
                    items-center
                    justify-between
                    w-full
                    py-1
                    text-left
                    select-none
                "
                aria-expanded={isOpen}
            >

                <span className="font-medium text-forest">

                    {title}

                </span>

                <motion.span

                    animate={
                        prefersReduced
                            ? {}
                            : { rotate: isOpen ? 180 : 0 }
                    }

                    transition={{
                        duration: 0.25
                    }}

                >

                    <ChevronDown
                        className="w-4 h-4 text-soil/60"
                    />

                </motion.span>

            </button>

            {/* ------------------------------------------------ */}
            {/* Body                                             */}
            {/* ------------------------------------------------ */}

            <AnimatePresence initial={false}>

                {isOpen && (

                    <motion.div

                        initial={
                            prefersReduced
                                ? false
                                : {
                                      opacity: 0,
                                      height: 0
                                  }
                        }

                        animate={{
                            opacity: 1,
                            height: "auto"
                        }}

                        exit={
                            prefersReduced
                                ? false
                                : {
                                      opacity: 0,
                                      height: 0
                                  }
                        }

                        transition={{
                            duration: 0.25
                        }}

                        className="overflow-hidden"

                    >

                        <div className="pt-3">

                            {children}

                        </div>

                    </motion.div>

                )}

            </AnimatePresence>

        </section>

    );

}

export default memo(FilterSection);