// @ts-check
import { place, seeded } from './svg.js';
import { defs, shell, lighting, garland, windowPane, coffeeBar, basket, fireplace, tree, lamp, sofaAndCouple, dogBed, overlays } from './objects.js';

/** @typedef {import('./layouts.js').Layout} Layout */

/**
 * The whole living room as one SVG string, back to front.
 * @param {Layout} L
 * @param {number} logs  logs in the fire when the picture is drawn
 */
export function buildScene(L, logs) {
  const r = seeded(11);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.w} ${L.h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">` +
    defs(L) +
    shell(L) +
    lighting(L) +
    garland(L.w) +
    place(L.window, windowPane(r)) +
    place(L.coffee, coffeeBar(L.shelf)) +
    place(L.fireplace, fireplace(L.frames, logs)) +
    place(L.basket, basket()) +
    place(L.tree, tree(r)) +
    (L.lamp ? place(L.lamp, lamp()) : '') +
    place(L.sofa, sofaAndCouple()) +
    place(L.dog, dogBed()) +
    overlays(L) +
    '</svg>'
  );
}
