/*
 * One cycle of the hero diagram, shared by the 2D and the 3D versions so
 * both tell the same story: the three problems travel in and reach the core
 * together, the core registers them, then three results leave at once and
 * land on the right, then a short rest. Seconds within the cycle.
 */

export const CYCLE = 4.8;

/** A packet fades in as it leaves its box and out as it lands. */
export const FADE = 0.12;

/** The problems reach the core. */
export const IN_ARRIVAL = 1.8;

/** The results leave the core. */
export const OUT_START = 2.1;

/** The core flashes as the problems arrive: full this long after IN_ARRIVAL… */
export const FLASH_PEAK = 0.1;

/** …and back to rest this long after it. */
export const FLASH_END = 0.6;
