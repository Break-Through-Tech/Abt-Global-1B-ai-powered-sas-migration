/**
 * Data colors, in one place. UI colors live as tokens in index.css. These are for charts,
 * where a value picks its color at runtime, so they need to be readable from TypeScript.
 */

/** Abt red ramp for the state map, light to dark. White text is used from step 3 up. */
export const MAP_RAMP = ["#f7e4e5", "#e9b3b6", "#d1676c", "#b0262c", "#6e1418"];

/** Ink ramp for 1 to 5 stars in stacked rating strips. */
export const STAR_SHADES = ["#d9d9d9", "#a6a6a6", "#737373", "#404040", "#1a1a1a"];

/** Fill for tiles with too little data to color (their dashed outline is the no-data token). */
export const NO_DATA_FILL = "#f5f5f5";

/** Movement between runs: RGB triples so cell strength can set the alpha. */
export const MOVEMENT_RGB = { up: "23,112,63", down: "187,33,39", same: "26,26,26", other: "102,102,102" };
export const EMPTY_CELL = "#fafafa";
