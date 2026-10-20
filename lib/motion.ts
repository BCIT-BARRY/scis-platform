export const GRIDS = ".grid-2, .grid-3, .grid-4, .grid-5";

// Blocks that get the page entry motion; kept in sync with globals.css by motion.unit.test.ts.
export const BLOCK_SELECTOR = `:is(.container > :not(${GRIDS}), :is(${GRIDS}) > *):not(.reveal, .appear, [data-motion="manual"] *)`;
