// @ts-check
/** @typedef {import('./svg.js').Spot} Spot */

/**
 * Where everything stands in the living room. The calendar is landscape on
 * wide screens (6 × 4 doors) and portrait on phones (4 × 6 doors), so the
 * room is arranged twice instead of being cropped.
 * @typedef {object} Layout
 * @property {'landscape' | 'portrait'} name
 * @property {number} w  viewBox width
 * @property {number} h  viewBox height
 * @property {number} floor  y where the wall meets the floor
 * @property {Spot} window
 * @property {Spot} coffee
 * @property {boolean} shelf  mug shelf above the coffee bar
 * @property {Spot} basket
 * @property {Spot} fireplace
 * @property {boolean} frames  little frames beside the TV
 * @property {Spot} tree
 * @property {Spot | null} lamp
 * @property {Spot} sofa
 * @property {{ x: number, y: number, rx: number, ry: number }} rug
 * @property {Spot} dog
 */

/** @type {Layout} */
export const LANDSCAPE = {
  name: 'landscape',
  w: 800,
  h: 600,
  floor: 440,
  window: { x: 90, y: 326 },
  coffee: { x: 240, y: 440 },
  shelf: true,
  basket: { x: 302, y: 452 },
  fireplace: { x: 400, y: 440 },
  frames: true,
  tree: { x: 612, y: 440 },
  lamp: { x: 748, y: 440 },
  sofa: { x: 400, y: 597, s: 0.85 },
  rug: { x: 400, y: 562, rx: 300, ry: 34 },
  dog: { x: 660, y: 574 },
};

/** @type {Layout} */
export const PORTRAIT = {
  name: 'portrait',
  w: 480,
  h: 760,
  floor: 470,
  window: { x: 78, y: 228, s: 0.68 },
  coffee: { x: 80, y: 470, s: 0.85 },
  shelf: false,
  basket: { x: 160, y: 480, s: 0.8 },
  fireplace: { x: 268, y: 470, s: 0.85 },
  frames: false,
  tree: { x: 410, y: 470, s: 0.78 },
  lamp: null,
  sofa: { x: 240, y: 742, s: 0.85 },
  rug: { x: 250, y: 612, rx: 220, ry: 38 },
  dog: { x: 362, y: 592, s: 0.8 },
};

/** The arrangement that matches the calendar's shape. @param {number} width @param {number} height */
export const pickLayout = (width, height) => (width < height ? PORTRAIT : LANDSCAPE);
