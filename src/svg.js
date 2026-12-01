// @ts-check
/** Small helpers for writing SVG as strings. */

/** Round to one decimal place to keep the markup compact. @param {number} n */
export const f = (n) => n.toFixed(1);

/**
 * Deterministic random numbers in [0, 1), so the scene and the door order
 * look the same on every visit and every device.
 * @param {number} seed
 * @returns {() => number}
 */
export function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Point on a quadratic Bézier curve. @param {number} a @param {number} b @param {number} c @param {number} t */
export const bezier = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * c;

/**
 * Where an object stands: the bottom centre of its drawing, and its scale.
 * @typedef {{ x: number, y: number, s?: number }} Spot
 */

/** Position a drawing that was made in local coordinates. @param {Spot} at @param {string} body */
export const place = (at, body) => `<g transform="translate(${f(at.x)} ${f(at.y)}) scale(${at.s ?? 1})">${body}</g>`;

/** A 24 × 22 heart. */
export const HEART =
  'M12 21.5 10.3 20C4.2 14.5 0 10.8 0 6.3 0 2.7 2.8 0 6.4 0c2 0 4 .9 5.6 2.4C13.6.9 15.6 0 17.6 0 21.2 0 24 2.7 24 6.3c0 4.5-4.2 8.2-10.3 13.7z';
