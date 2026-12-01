// @ts-check
/**
 * Drawings for the living room.
 *
 * Each object is drawn in its own local coordinates with (0, 0) where it
 * stands on the floor, then positioned by `place()` from a Layout. Parts that
 * react to taps carry ids or classes used by room.js and the page CSS. Their
 * resting state is written as plain attributes, so the same SVG also works as
 * the still picture printed on the calendar doors.
 */
import { f, bezier, HEART } from './svg.js';
import { PEOPLE } from './config.js';

/** @typedef {import('./layouts.js').Layout} Layout */

const INK = '#2a2220';
const BRASS = '#c9a14a';
const WOOD = '#5a3322';
const WOOD_LIGHT = '#7a4a30';
const WOOD_DARK = '#3e2216';
const CREAM = '#f1e4d6';
const BERRY = '#c8243b';
const PINE = '#2f7d4f';
const SNOW = '#fffaf6';
const WARM_BULBS = ['#ffd36b', '#ffe2a0', '#ffc977', '#fff3d6'];

/** Log positions inside the fireplace, filled from the bottom: [x, y, angle]. */
const LOG_SLOTS = [[-16, -16, -6], [16, -16, 6], [0, -24, 0], [-12, -32, -14], [12, -32, 14], [0, -40, 0]];
export const MAX_LOGS = LOG_SLOTS.length;

/** How big the flames are for a given number of logs. @param {number} logs */
export const flameScale = (logs) => (logs <= 0 ? 0 : 0.35 + logs * 0.11);

/** Dashed ring that says "tap me" when the living room first opens. @param {number} x @param {number} y @param {number} r */
const hint = (x, y, r) => `<circle class="hint" cx="${x}" cy="${y}" r="${r}" fill="none" opacity="0" pointer-events="none"/>`;

/** A big string-light bulb. @param {number} x @param {number} y @param {number} i */
const bulb = (x, y, i) =>
  `<circle class="bglow" style="--i:${i}" cx="${f(x)}" cy="${f(y)}" r="11" fill="url(#bulb)" opacity=".6" pointer-events="none"/>` +
  `<rect x="${f(x - 2)}" y="${f(y - 6)}" width="4" height="4" fill="#173a26"/>` +
  `<ellipse class="bulb b${i % 4}" style="--i:${i}" cx="${f(x)}" cy="${f(y + 1)}" rx="3.4" ry="4.8" fill="${WARM_BULBS[i % 4]}"/>`;

/** A tiny fairy light. @param {number} x @param {number} y @param {number} i */
const light = (x, y, i) =>
  `<circle class="bglow" style="--i:${i}" cx="${f(x)}" cy="${f(y)}" r="7" fill="url(#bulb)" opacity=".7" pointer-events="none"/>` +
  `<circle class="bulb b${i % 4}" style="--i:${i}" cx="${f(x)}" cy="${f(y)}" r="1.8" fill="#fff1c4"/>`;

/** @param {string} id @param {string} top @param {string} bottom */
const linear = (id, top, bottom) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;

/** @param {string} id @param {string} colour @param {number} strength */
const radial = (id, colour, strength) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${colour}" stop-opacity="${strength}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`;

/** Gradients and clip paths. Clip paths are in the local coordinates of the object that uses them. @param {Layout} L */
export function defs(L) {
  const fp = L.fireplace;
  const s = fp.s ?? 1;
  return (
    '<defs>' +
    linear('wall', '#3f1220', '#7a2a3d') +
    linear('floor', '#6e4029', '#43230f') +
    linear('night', '#121d3a', '#3d5283') +
    linear('screen', '#ebe6d4', '#cfc6aa') +
    linear('sofa', '#2b7149', '#163f29') +
    radial('warm', '#ffcf7a', 0.5) +
    radial('cool', '#cfe2ff', 0.32) +
    radial('bulb', '#ffe7a8', 0.85) +
    radial('fireglow', '#ff9a3c', 0.7) +
    `<radialGradient id="warmth" gradientUnits="userSpaceOnUse" cx="${f(fp.x)}" cy="${f(fp.y - 60 * s)}" r="${f(460 * s)}"><stop offset="0" stop-color="#ff9a3c" stop-opacity=".55"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>` +
    '<radialGradient id="vig" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="#16040c" stop-opacity="0"/><stop offset="1" stop-color="#16040c" stop-opacity=".5"/></radialGradient>' +
    '<clipPath id="glass"><rect x="-55" y="-208" width="110" height="204"/></clipPath>' +
    '<clipPath id="screenclip"><rect x="-73" y="-251" width="146" height="86"/></clipPath>' +
    '<clipPath id="blanket"><path d="M-13 -96Q-13 -134 19 -137H55Q89 -134 93 -96Z"/></clipPath>' +
    `<clipPath id="dogclip"><path d="${DOG_BODY}"/></clipPath>` +
    '</defs>'
  );
}

/** Wall, wainscoting, floorboards and rug. @param {Layout} L */
export function shell(L) {
  const { w, h, floor: fy, rug } = L;
  let o = `<rect width="${w}" height="${fy}" fill="url(#wall)"/>`;
  for (let x = 8; x < w; x += 28) o += `<rect x="${x}" width="10" height="${fy}" fill="#fff" opacity=".028"/>`;
  o += `<rect y="${fy - 106}" width="${w}" height="96" fill="#3a0f1c" opacity=".35"/><rect y="${fy - 109}" width="${w}" height="5" fill="#9a4357" opacity=".55"/>`;
  for (let x = 18; x < w; x += 88) o += `<rect x="${x}" y="${fy - 92}" width="68" height="68" rx="3" fill="none" stroke="#9a4357" stroke-opacity=".3" stroke-width="2"/>`;
  o += `<rect y="${fy - 12}" width="${w}" height="12" fill="#2a0b15"/><rect y="${fy}" width="${w}" height="${h - fy}" fill="url(#floor)"/>`;
  const vx = w / 2;
  const spread = 1 + (1.3 * (h - fy)) / 160;
  for (let x = -w * 0.7; x <= w * 1.7; x += 56) {
    o += `<path d="M${f(x)} ${fy}L${f(vx + (x - vx) * spread)} ${h}" stroke="#2a140b" stroke-opacity=".32" stroke-width="1.5"/>`;
  }
  o +=
    `<ellipse cx="${rug.x}" cy="${rug.y}" rx="${rug.rx}" ry="${rug.ry}" fill="#d6aaa6"/>` +
    `<ellipse cx="${rug.x}" cy="${rug.y}" rx="${rug.rx - 18}" ry="${rug.ry - 7}" fill="none" stroke="#a8263b" stroke-width="4"/>` +
    `<ellipse cx="${rug.x}" cy="${rug.y}" rx="${rug.rx - 50}" ry="${rug.ry - 15}" fill="none" stroke="#fbeee6" stroke-width="2" stroke-dasharray="6 8"/>`;
  return o;
}

/** Light pooling from the TV, fire, tree and lamp, painted on the wall behind everything. @param {Layout} L */
export function lighting(L) {
  const fp = L.fireplace;
  const fs = fp.s ?? 1;
  const t = L.tree;
  const ts = t.s ?? 1;
  let o =
    `<circle id="tvGlow" cx="${f(fp.x)}" cy="${f(fp.y - 208 * fs)}" r="${f(240 * fs)}" fill="url(#cool)" pointer-events="none"/>` +
    `<circle id="fireGlow" cx="${f(fp.x)}" cy="${f(fp.y - 60 * fs)}" r="${f(210 * fs)}" fill="url(#fireglow)" opacity=".36" pointer-events="none"/>` +
    `<circle id="treeGlow" cx="${f(t.x)}" cy="${f(t.y - 140 * ts)}" r="${f(210 * ts)}" fill="url(#warm)" pointer-events="none"/>`;
  if (L.lamp) {
    const ls = L.lamp.s ?? 1;
    o += `<circle id="lampGlow" cx="${f(L.lamp.x)}" cy="${f(L.lamp.y - 225 * ls)}" r="${f(170 * ls)}" fill="url(#warm)" pointer-events="none"/>`;
  }
  return o;
}

/** String lights draped along the ceiling. @param {number} w */
export function garland(w) {
  const swags = Math.max(1, Math.round(w / 400));
  const span = w / swags;
  let o = '';
  let i = 0;
  for (let k = 0; k < swags; k++) {
    const x0 = k * span - (k === 0 ? 10 : 0);
    const x2 = (k + 1) * span + (k === swags - 1 ? 10 : 0);
    const x1 = (x0 + x2) / 2;
    const d = `M${f(x0)} 34Q${f(x1)} 100 ${f(x2)} 34`;
    o += `<path d="${d}" fill="none" stroke="#1d5538" stroke-width="6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${PINE}" stroke-width="2" stroke-dasharray="3 7"/>`;
    for (let t = 0.06; t < 1; t += 0.09) o += bulb(bezier(x0, x1, x2, t), bezier(34, 100, 34, t) + 6, i++);
  }
  return o;
}

/** Snowy night window with curtains and a candle on the sill. @param {() => number} r */
export function windowPane(r) {
  let flakes = '';
  for (let i = 0; i < 22; i++) {
    flakes += `<circle class="flake" style="--i:${i}" cx="${f(-55 + r() * 110)}" cy="${f(-208 + r() * 190)}" r="${f(0.8 + r() * 1.6)}" fill="#fff" opacity=".85"/>`;
  }
  return (
    `<rect x="-95" y="-229" width="190" height="6" rx="3" fill="${BRASS}"/>` +
    `<rect x="-63" y="-216" width="126" height="220" fill="${CREAM}"/><rect x="-55" y="-208" width="110" height="204" fill="url(#night)"/>` +
    `<g clip-path="url(#glass)"><circle cx="27" cy="-174" r="14" fill="#fff4dc"/><circle cx="22" cy="-178" r="3" fill="#efdcbc"/>${flakes}` +
    '<path d="M-39 -24l8-26 8 26zM-25 -20l6-18 6 18z" fill="#24365e"/><path d="M-65 -4Q-25 -28 15 -16T75 -24V4H-65Z" fill="#eef2fb"/></g>' +
    `<path d="M0 -208V-4M-55 -106H55" stroke="${CREAM}" stroke-width="5"/><rect x="-71" y="0" width="142" height="10" rx="2" fill="${CREAM}"/>` +
    '<circle cx="29" cy="-20" r="18" fill="url(#bulb)" pointer-events="none"/><rect x="25" y="-20" width="8" height="20" rx="1.5" fill="#fff6e6"/><path d="M29 -29q-4 5 0 8 4-3 0-8z" fill="#ffc14d"/>' +
    '<path d="M-91 -223H-39Q-47 -136 -33 -76Q-53 -6 -43 98H-91Z" fill="#1f5e3b"/><path d="M91 -223H39Q47 -136 33 -76Q53 -6 43 98H91Z" fill="#1f5e3b"/>' +
    '<path d="M-75 -220Q-79 -76 -73 98M-57 -220Q-61 -76 -55 98M75 -220Q79 -76 73 98M57 -220Q61 -76 55 98" stroke="#163f29" stroke-width="3" fill="none"/>' +
    `<ellipse cx="-37" cy="-74" rx="7" ry="5" fill="${BRASS}"/><ellipse cx="37" cy="-74" rx="7" ry="5" fill="${BRASS}"/>`
  );
}

/** A mug with an initial on it. @param {number} x @param {number} y @param {string} colour @param {string} letter */
const mug = (x, y, colour, letter) =>
  `<rect x="${x}" y="${y - 22}" width="20" height="22" rx="3" fill="${SNOW}"/><path d="M${x + 20} ${y - 17}q7 0 7 6t-7 6" stroke="${SNOW}" stroke-width="3" fill="none"/>` +
  `<text x="${x + 10}" y="${y - 6}" font-size="13" font-weight="700" text-anchor="middle" font-family="Fredoka, Trebuchet MS, sans-serif" fill="${colour}">${letter}</text>`;

/** An espresso cup that fills from the bottom. @param {number} cx */
const cup = (cx) =>
  `<path d="M${cx - 7} -109H${cx + 7}V-100Q${cx + 7} -96 ${cx + 3} -96H${cx - 3}Q${cx - 7} -96 ${cx - 7} -100Z" fill="#fff"/>` +
  `<rect class="fill" x="${cx - 6}" y="-108" width="12" height="10" fill="#6b3a1e" opacity="0"/><path d="M${cx - 7} -109H${cx + 7}" stroke="#e8dccf" stroke-width="1.2"/>`;

/** Sideboard with a red espresso machine, two cups, beans and a plant. @param {boolean} shelf */
export function coffeeBar(shelf) {
  let o = '';
  if (shelf) {
    o +=
      `<rect x="-60" y="-242" width="120" height="6" rx="2" fill="${WOOD_LIGHT}"/><path d="M-48 -236v8h4M48 -236v8h-4" stroke="${WOOD_DARK}" stroke-width="3" fill="none"/>` +
      mug(-30, -242, BERRY, PEOPLE.him.initial) +
      mug(0, -242, PINE, PEOPLE.her.initial) +
      '<rect x="34" y="-256" width="14" height="14" rx="2" fill="#c47a3a"/><path d="M41 -256q-8-10-2-16q2 8 2 16q2-12 9-14q-3 8-9 14" fill="#3a8a5a"/>';
  }
  o +=
    `<rect x="-68" y="-92" width="136" height="8" rx="2" fill="${WOOD_LIGHT}"/><rect x="-64" y="-84" width="128" height="76" fill="${WOOD}"/>` +
    `<rect x="-58" y="-78" width="52" height="64" rx="2" fill="none" stroke="${WOOD_DARK}" stroke-opacity=".6"/><rect x="6" y="-78" width="52" height="64" rx="2" fill="none" stroke="${WOOD_DARK}" stroke-opacity=".6"/>` +
    `<circle cx="-12" cy="-46" r="2.2" fill="${BRASS}"/><circle cx="12" cy="-46" r="2.2" fill="${BRASS}"/><rect x="-58" y="-8" width="8" height="8" fill="${WOOD_DARK}"/><rect x="50" y="-8" width="8" height="8" fill="${WOOD_DARK}"/>` +
    `<rect x="14" y="-118" width="20" height="26" rx="4" fill="#f6efe6" opacity=".9"/><rect x="16" y="-108" width="16" height="14" rx="2" fill="#5a2e1e"/><rect x="13" y="-122" width="22" height="5" rx="2" fill="${WOOD}"/>` +
    '<rect x="42" y="-106" width="16" height="14" rx="2" fill="#c47a3a"/><path d="M50 -106q-10-8-6-18q4 8 6 18q0-14 8-18q0 10-8 18" fill="#3a8a5a"/>';
  o +=
    '<g data-act="coffee">' +
    `<rect x="-60" y="-170" width="68" height="74" rx="8" fill="${BERRY}"/><path d="M-52 -170A8 8 0 0 0 -60 -162V-104A8 8 0 0 0 -52 -96H-48V-170Z" fill="#000" opacity=".15"/>` +
    '<rect x="-63" y="-176" width="74" height="8" rx="3" fill="#d9dde2"/>' +
    `<circle cx="-40" cy="-150" r="9" fill="#f6efe6" stroke="#d9dde2" stroke-width="2"/><line id="needle" x1="-40" y1="-150" x2="-40" y2="-157" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>` +
    '<circle id="coffeeLight" cx="-14" cy="-150" r="3.5" fill="#5a1520"/>' +
    '<rect x="-52" y="-134" width="52" height="8" rx="2" fill="#2b2b30"/><rect x="-44" y="-126" width="36" height="6" rx="3" fill="#2b2b30"/><path d="M-8 -123H14" stroke="#2b2b30" stroke-width="5" stroke-linecap="round"/>' +
    '<rect x="-36" y="-120" width="5" height="5" fill="#2b2b30"/><rect x="-22" y="-120" width="5" height="5" fill="#2b2b30"/>' +
    '<path class="stream" d="M-33.5 -115V-100M-19.5 -115V-100" stroke="#6b3a1e" stroke-width="2" stroke-dasharray="3 2" opacity="0"/>' +
    cup(-34) +
    cup(-18) +
    '<rect x="-58" y="-96" width="64" height="4" rx="1" fill="#c9ced4"/>' +
    '<g id="steam" opacity="0"><path class="wisp" d="M-34 -113q-4-6 0-12t0-12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/><path class="wisp w2" d="M-18 -113q4-6 0-12t0-12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/></g>' +
    '<rect x="-64" y="-178" width="78" height="86" fill="transparent"/>' +
    hint(-26, -136, 46) +
    '</g>';
  return o;
}

/** A split log with its cut end showing. @param {number} x @param {number} y @param {number} a */
const loose = (x, y, a) =>
  `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-16" y="-5" width="32" height="10" rx="5" fill="#6b3a22"/><rect x="-14" y="-5" width="26" height="3" rx="1.5" fill="#855033"/><circle cx="14" r="5" fill="#d7a46a"/><circle cx="14" r="2.6" fill="none" stroke="#a8703e"/></g>`;

/** Wicker basket of firewood. */
export function basket() {
  return (
    '<g data-act="fire">' +
    loose(-14, -40, -14) +
    loose(10, -44, 10) +
    loose(-2, -50, -4) +
    '<path d="M-27 -36H27L21 0H-21Z" fill="#8a5a32"/><path d="M-26 -27H26M-24 -18H24M-23 -9H23" stroke="#6e4426" stroke-width="2"/>' +
    '<path d="M-14 -36L-11 0M0 -36V0M14 -36L11 0" stroke="#6e4426" stroke-opacity=".6" stroke-width="2"/><rect x="-29" y="-38" width="58" height="5" rx="2" fill="#a06a3a"/>' +
    hint(0, -30, 36) +
    '</g>'
  );
}

const FLAME = 'M0 -78C16 -56 28 -40 26 -20C24 -4 13 2 0 2C-13 2 -24 -4 -26 -20C-28 -40 -16 -56 0 -78Z';

/** One tongue of flame; the wrapper places it so CSS can animate the path freely. @param {number} x @param {number} s @param {string} colour @param {string} cls */
const flame = (x, s, colour, cls) => `<g transform="translate(${x} 0) scale(${s})"><path class="fl ${cls}" d="${FLAME}" fill="${colour}"/></g>`;

const LOG =
  '<rect x="-22" y="-5" width="44" height="10" rx="5" fill="#6b3a22"/><rect x="-20" y="-5" width="38" height="3" rx="1.5" fill="#855033"/>' +
  '<circle cx="20" r="5" fill="#d7a46a"/><circle cx="20" r="2.6" fill="none" stroke="#a8703e"/>';

/** A stocking hung from the mantel. @param {number} x @param {string} colour @param {string} letter @param {string} ink */
const stocking = (x, colour, letter, ink) =>
  `<g transform="translate(${x} -130)"><path d="M-9 0V26Q-9 38 3 38H13Q21 38 21 30Q21 24 11 22H7V0Z" fill="${colour}"/><path d="M-9 26Q-9 38 3 38H5V24Q-2 24 -9 22Z" fill="#000" opacity=".12"/>` +
  `<rect x="-11" y="-2" width="22" height="10" rx="2" fill="${SNOW}"/><text x="0" y="6.2" font-size="8" font-weight="700" text-anchor="middle" font-family="Fredoka, Trebuchet MS, sans-serif" fill="${ink}">${letter}</text></g>`;

/** A small gold frame on the wall. @param {number} x @param {number} y @param {number} w @param {number} h @param {string} inner */
const frame = (x, y, w, h, inner) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${BRASS}"/><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" fill="#f6ead9"/>${inner}`;

/** What's on TV: an office sitcom, drawn in its own 164 × 98 screen space. */
const OFFICE =
  '<rect x="283" y="233" width="164" height="98" fill="url(#screen)"/>' +
  '<rect x="296" y="236" width="30" height="4" fill="#fffdf0"/><rect x="350" y="236" width="30" height="4" fill="#fffdf0"/><rect x="404" y="236" width="30" height="4" fill="#fffdf0"/>' +
  '<rect x="396" y="250" width="44" height="34" fill="#b9cfe0"/><path d="M396 255H440M396 260H440M396 265H440M396 270H440M396 275H440M396 280H440" stroke="#eef2f4" stroke-width="1.5"/>' +
  '<rect x="290" y="252" width="28" height="64" fill="#b3a684"/><circle cx="313" cy="286" r="1.6" fill="#7a6d4f"/><rect x="324" y="280" width="18" height="36" fill="#9aa0a4"/><path d="M324 292H342M324 304H342" stroke="#7d8387"/>' +
  '<rect x="283" y="316" width="164" height="15" fill="#8e8a7a"/>' +
  '<circle cx="372" cy="281" r="7" fill="#d8a98a"/><path d="M365 279a7 7 0 0 1 14 0q-7-4-14 0z" fill="#3a2a20"/><path d="M359 302Q360 289 372 289Q384 289 385 302Z" fill="#f4f4f2"/><path d="M372 290l-2 4 2 8 2-8z" fill="#5a6a8a"/>' +
  '<rect x="346" y="300" width="82" height="7" fill="#a07a4f"/><rect x="349" y="307" width="76" height="24" fill="#8a6743"/><rect x="396" y="282" width="24" height="16" rx="1" fill="#3a3d42"/><rect x="406" y="298" width="4" height="3" fill="#3a3d42"/><rect x="354" y="292" width="7" height="8" rx="1" fill="#fff"/>';

/** The Christmas episode: lights on the office wall, a little tree and a Santa hat. */
const OFFICE_XMAS =
  '<g id="xmasBits" opacity="0"><path d="M286 246Q326 256 366 246T446 246" stroke="#2f7d4f" stroke-width="2" fill="none"/>' +
  [300, 316, 332, 348, 364, 380, 396, 412, 428, 444].map((x, i) => `<circle cx="${x}" cy="${249 + (i % 2) * 2}" r="2" fill="${['#e23b3b', '#f5c451', '#4a9be8'][i % 3]}"/>`).join('') +
  '<path d="M304 278L316 304H292Z" fill="#2f7d4f"/><rect x="300" y="304" width="8" height="8" fill="#8d3a2c"/><circle cx="304" cy="277" r="2" fill="#f5c451"/>' +
  '<path d="M364 279Q365 268 377 268L387 263L384 272Q381 277 380 279Z" fill="#c8243b"/><rect x="363" y="277" width="18" height="3.5" rx="1.75" fill="#fff"/><circle cx="387" cy="263" r="2.2" fill="#fff"/></g>';

/** TV mounted above the mantel. */
const tvSet = () =>
  '<g data-act="tv">' +
  '<rect x="-6" y="-160" width="12" height="16" fill="#1b1416"/><rect x="-80" y="-258" width="160" height="100" rx="5" fill="#1b1416"/>' +
  `<g clip-path="url(#screenclip)"><g id="tvContent" transform="translate(-73 -251) scale(.8902 .8776) translate(-283 -233)">${OFFICE}${OFFICE_XMAS}</g>` +
  '<rect id="tvOff" x="-73" y="-251" width="146" height="86" fill="#0d0b0c" opacity="0"/></g>' +
  '<path d="M-73 -251h50l-25 86h-25z" fill="#fff" opacity=".07" pointer-events="none"/><circle cx="72" cy="-162" r="1.5" fill="#ff6b6b"/>' +
  hint(0, -208, 64) +
  '</g>';

/** Painted-brick fireplace with the fire, mantel, stockings and the TV above. @param {boolean} frames @param {number} logs */
export function fireplace(frames, logs) {
  let bricks = '';
  for (let row = 0, y = -121; y < -8; y += 11, row++) {
    bricks += `M-90 ${y}H90`;
    for (let x = -90 + (row % 2 ? 11 : 22); x < 90; x += 22) bricks += `M${x} ${y}v-11`;
  }
  let garlandLights = '';
  let i = 60;
  for (const [x0, x2] of [[-100, 0], [0, 100]]) {
    for (let t = 0.12; t < 1; t += 0.22) garlandLights += light(bezier(x0, (x0 + x2) / 2, x2, t), bezier(-131, -115, -131, t) + 2, i++);
  }
  let o = '';
  if (frames) {
    o +=
      frame(118, -272, 44, 54, `<path transform="translate(128 -256)" d="${HEART}" fill="${BERRY}"/>`) +
      frame(128, -206, 32, 40, '<ellipse cx="144" cy="-181" rx="6" ry="5" fill="#5a2e1e"/><circle cx="137" cy="-190" r="2.4" fill="#5a2e1e"/><circle cx="142" cy="-194" r="2.4" fill="#5a2e1e"/><circle cx="147" cy="-194" r="2.4" fill="#5a2e1e"/><circle cx="152" cy="-190" r="2.4" fill="#5a2e1e"/>');
  }
  o +=
    '<g data-act="fire">' +
    `<rect x="-90" y="-132" width="180" height="132" fill="#ece2d4"/><path d="${bricks}" stroke="#d3c2ad" fill="none"/><rect x="-90" y="-132" width="14" height="132" fill="#000" opacity=".06"/>` +
    '<path d="M-52 -8V-72Q-52 -104 0 -104Q52 -104 52 -72V-8Z" fill="#1c0d0a" stroke="#d3c2ad" stroke-width="4"/><path d="M-40 -30H40M-44 -52H44M-38 -74H38" stroke="#2b1410" stroke-width="2"/>' +
    '<ellipse id="embers" cx="0" cy="-12" rx="34" ry="5" fill="#ff6b3a" opacity=".6"/>' +
    `<g transform="translate(0 -14)"><g id="flames" transform="scale(${flameScale(logs)})">` +
    flame(-17, 0.62, '#f5a43a', 'fl2') +
    flame(17, 0.55, '#f5a43a', 'fl3') +
    flame(0, 1, '#f07a24', 'fl1') +
    flame(0, 0.68, '#f5c451', 'fl4') +
    flame(0, 0.38, '#fff1b8', 'fl5') +
    '</g></g>' +
    LOG_SLOTS.map(([x, y, a], n) => `<g transform="translate(${x} ${y}) rotate(${a})"><g class="log" opacity="${n < logs ? 1 : 0}">${LOG}</g></g>`).join('') +
    '<path d="M-36 -10H36M-30 -10V-4M30 -10V-4" stroke="#2b2b30" stroke-width="3"/><g id="sparks" transform="translate(0 -44)"></g>' +
    '<rect x="-100" y="-8" width="200" height="12" rx="2" fill="#8c7f73"/><rect x="-100" y="-8" width="200" height="2" fill="#a89b8e"/>' +
    `<rect x="-102" y="-144" width="204" height="14" rx="3" fill="${WOOD}"/><rect x="-102" y="-144" width="204" height="3" rx="1.5" fill="${WOOD_LIGHT}"/><rect x="-92" y="-130" width="10" height="9" fill="${WOOD}"/><rect x="82" y="-130" width="10" height="9" fill="${WOOD}"/>` +
    '<path d="M-100 -131Q-50 -115 0 -131Q50 -115 100 -131" stroke="#1d5538" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    garlandLights +
    stocking(-72, BERRY, PEOPLE.him.initial, BERRY) +
    stocking(60, PINE, PEOPLE.her.initial, '#1f5e3b') +
    hint(0, -56, 58) +
    '</g>' +
    tvSet();
  return o;
}

/** A wrapped present. @param {number} x @param {number} y @param {number} w @param {number} h @param {string} c @param {string} ribbon */
const gift = (x, y, w, h, c, ribbon) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/><rect x="${x}" y="${y}" width="${f(w * 0.2)}" height="${h}" fill="#000" opacity=".15"/>` +
  `<rect x="${x + w / 2 - 3}" y="${y}" width="6" height="${h}" fill="${ribbon}"/><rect x="${x}" y="${f(y + h * 0.4)}" width="${w}" height="5" fill="${ribbon}"/>` +
  `<path d="M${x + w / 2} ${y}c-4-10-14-8-10-1zm0 0c4-10 14-8 10-1z" fill="${ribbon}"/>`;

/** Christmas tree with lights, baubles, tinsel, a star and presents. @param {() => number} r */
export function tree(r) {
  /** Half-width of the tree's outline at local height y. @param {number} y */
  const halfWidth = (y) => Math.max(0, (y + 280) / 265) * 88;
  let o = '<g data-act="lights"><path d="M-22 -20H22L16 10H-16Z" fill="#8d3a2c"/><rect x="-26" y="-25" width="52" height="8" rx="2" fill="#a8463a"/>';
  for (let k = 0; k < 6; k++) {
    const b = -15 - k * 42;
    const hw = 86 - k * 12.5;
    const tip = b - 74 + k * 4;
    const step = hw / 2;
    let d = `M0 ${tip}L${f(hw)} ${b}`;
    for (let j = 0; j < 4; j++) {
      const x1 = hw - step * (j + 1);
      d += `Q${f(x1 + step / 2)} ${b + 9} ${f(x1)} ${b}`;
    }
    o +=
      `<path d="${d}Z" fill="#23653f"/><path d="M0 ${tip}L${f(-hw)} ${b}Q${f(-hw * 0.5)} ${b + 9} 0 ${b}Z" fill="#174a2e" opacity=".85"/>` +
      `<path d="M${f(hw * 0.2)} ${tip + 20}Q${f(hw * 0.45)} ${b - 14} ${f(hw * 0.8)} ${b - 2}" stroke="#3a8a5a" stroke-width="2" fill="none" opacity=".6"/>`;
  }
  for (const [y1, y2] of [[-190, -178], [-140, -122], [-90, -68], [-45, -30]]) {
    o += `<path d="M${f(-halfWidth(y1) * 0.8)} ${y1}Q0 ${y2 + 12} ${f(halfWidth(y2) * 0.8)} ${y2}" stroke="#f5c451" stroke-width="2.5" stroke-dasharray="1 5" stroke-linecap="round" fill="none"/>`;
  }
  const baubles = [BERRY, '#f5c451', '#f28da0', SNOW, BERRY];
  for (let i = 0; i < 46; i++) {
    const y = -255 + r() * 230;
    const x = (r() * 2 - 1) * halfWidth(y) * 0.78;
    if (i % 2) {
      o += light(x, y, i);
    } else {
      const rr = 3.5 + r() * 2.5;
      o += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${baubles[(i / 2) % 5]}"/><circle cx="${f(x - rr * 0.35)}" cy="${f(y - rr * 0.35)}" r="${f(rr * 0.3)}" fill="#fff" opacity=".55"/>`;
    }
  }
  let star = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? 6.5 : 15;
    star += `${f(rad * Math.cos(a))},${f(-282 + rad * Math.sin(a))} `;
  }
  o += `<circle id="starGlow" cx="0" cy="-282" r="34" fill="url(#warm)" pointer-events="none"/><polygon id="star" points="${star.trim()}" fill="#f5c451"/>`;
  o += gift(-79, -28, 40, 34, BERRY, '#f5c451') + gift(45, -36, 36, 42, '#f5c451', BERRY) + gift(-41, -16, 30, 24, PINE, SNOW) + gift(13, -12, 34, 20, '#f28da0', SNOW);
  return o + hint(0, -150, 84) + '</g>';
}

/** Brass floor lamp with a cream shade. */
export function lamp() {
  return (
    '<path id="lampCone" d="M-41 -208L-85 0H87L41 -208Z" fill="#ffcf7a" opacity=".07" pointer-events="none"/>' +
    '<g data-act="lamp"><ellipse cx="0" cy="-3" rx="22" ry="5" fill="#2a1a14"/>' +
    `<rect x="-2" y="-212" width="5" height="209" fill="${BRASS}"/><path id="lampShade" d="M-30 -262H30L45 -208H-45Z" fill="#f6e3c0"/>` +
    '<path d="M-30 -262H-13L-25 -208H-45Z" fill="#000" opacity=".08"/><path d="M-45 -208H45" stroke="#dcb985" stroke-width="3"/>' +
    '<rect x="-46" y="-264" width="92" height="264" fill="transparent"/>' +
    hint(0, -235, 42) +
    '</g>'
  );
}

/** The two of you on the sofa, seen from behind: her head on his shoulder, his arm around her. */
export function sofaAndCouple() {
  const { him, her, skin } = PEOPLE;
  return (
    '<ellipse cx="0" cy="-2" rx="168" ry="8" fill="#140604" opacity=".4"/>' +
    '<g data-act="couple">' +
    `<path d="M-89 -106Q-87 -140 -59 -143H-13Q17 -140 19 -106Z" fill="${him.sweater}"/><rect x="-45" y="-162" width="20" height="24" rx="6" fill="${skin}"/>` +
    `<ellipse cx="-60" cy="-172" rx="5" ry="8" fill="${skin}"/><ellipse cx="-10" cy="-172" rx="5" ry="8" fill="${skin}"/><ellipse cx="-35" cy="-176" rx="25" ry="27" fill="${him.hair}"/>` +
    '<path d="M-51 -186q6-6 14-4M-33 -194q8-2 13 4" stroke="#000" stroke-opacity=".2" stroke-width="2" fill="none"/><path d="M-55 -195Q-35 -209 -15 -195" stroke="#cfe2ff" stroke-opacity=".35" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<path d="M-13 -96Q-13 -134 19 -137H55Q89 -134 93 -96Z" fill="#efe3d3"/>' +
    `<g clip-path="url(#blanket)"><path d="M1 -141V-94M25 -141V-94M49 -141V-94M73 -141V-94M-15 -122H95M-15 -109H95" stroke="${BERRY}" stroke-opacity=".28" stroke-width="3"/></g>` +
    `<g transform="rotate(-14 27 -166)"><path d="M3 -164Q-1 -132 9 -110H45Q55 -132 51 -164Z" fill="${her.hair}"/><ellipse cx="27" cy="-170" rx="24" ry="26" fill="${her.hair}"/>` +
    '<path d="M19 -154Q16 -130 22 -112M33 -154Q36 -130 31 -110" stroke="#000" stroke-opacity=".18" stroke-width="1.5" fill="none"/><path d="M10 -188Q27 -202 44 -188" stroke="#cfe2ff" stroke-opacity=".35" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    `<path d="M27 -174l-10-6v12zM27 -174l10-6v12z" fill="${BERRY}"/><circle cx="27" cy="-174" r="2.6" fill="#9c1d30"/></g>` +
    `<g transform="translate(-8 -238) scale(.8)"><path id="loveHeart" d="${HEART}" fill="${BERRY}" opacity="0"/></g>` +
    hint(-4, -176, 70) +
    '</g>' +
    '<rect x="-125" y="-120" width="250" height="114" rx="24" fill="url(#sofa)"/><path d="M0 -114V-12" stroke="#163f29" stroke-width="3"/>' +
    '<path d="M-103 -118H103" stroke="#7fd0a0" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="-151" y="-100" width="50" height="94" rx="22" fill="url(#sofa)"/><rect x="101" y="-100" width="50" height="94" rx="22" fill="url(#sofa)"/>' +
    '<path d="M-137 -98H-115M115 -98H137" stroke="#7fd0a0" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="-137" y="-8" width="10" height="8" fill="#2a160c"/><rect x="127" y="-8" width="10" height="8" fill="#2a160c"/>'
  );
}

/** Outline of the beagle's body lying curled on its side, nose to the left. */
const DOG_BODY = 'M-22 -10C-24 -28 0 -38 22 -38C40 -37 51 -26 49 -13C47 -2 30 3 10 3C-6 3 -20 0 -22 -10Z';

/** The beagle asleep in its bed: tricolour coat, long ears, chin on its paws. Waking parts start hidden. */
export function dogBed() {
  const tan = '#c27a3e';
  const tanDark = '#9c5a26';
  const white = '#f8f2e9';
  const shade = '#e2d5c4';
  return (
    '<g data-act="dog"><ellipse cx="0" cy="0" rx="68" ry="22" fill="#7d1b2e"/><ellipse cx="0" cy="-6" rx="54" ry="15" fill="#e8cbc2"/>' +
    '<ellipse cx="4" cy="2" rx="52" ry="6" fill="#000" opacity=".13"/>' +
    `<path d="M-4 -9H-46Q-51 -9 -51 -5Q-51 -1 -46 -1H-4Z" fill="${white}"/><path d="M0 -4H-42Q-47 -4 -47 0Q-47 4 -42 4H0Z" fill="${white}"/>` +
    `<path d="M-46 -5h-2.5M-42 0h-2.5" stroke="${shade}" stroke-width="1.2" stroke-linecap="round"/>` +
    `<g id="tailUp" opacity="0"><path d="M44 -26Q57 -40 51 -56" stroke="${tan}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M52.5 -50Q53 -54 51 -57" stroke="${white}" stroke-width="5.5" fill="none" stroke-linecap="round"/></g>` +
    `<path d="${DOG_BODY}" fill="${white}"/>` +
    '<g clip-path="url(#dogclip)">' +
    `<path d="M-24 -18C-14 -31 10 -41 30 -39C45 -37 53 -26 51 -12L40 -9C31 -19 10 -21 -18 -9Z" fill="${tan}"/>` +
    `<path d="M-8 -27C2 -37 23 -41 37 -35C45 -31 47 -25 45 -20C35 -26 14 -29 -4 -22Z" fill="${INK}"/>` +
    `<ellipse cx="37" cy="-12" rx="14" ry="10.5" fill="${tan}"/><path d="M25 -7Q35 -1 47 -8" stroke="${tanDark}" stroke-width="1.5" fill="none" opacity=".55"/>` +
    `<path d="M-22 -4C-6 2 26 4 50 -6V5H-22Z" fill="${shade}"/></g>` +
    `<ellipse cx="27" cy="0.5" rx="9" ry="3.2" fill="${white}"/>` +
    `<g id="tailSleep"><path d="M47 -17Q61 -8 51 1Q41 7 11 6" stroke="${tan}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M16 6.5Q12 6.6 8 6" stroke="${white}" stroke-width="5.5" fill="none" stroke-linecap="round"/></g>` +
    '<g transform="rotate(-4 -30 -10)"><g id="dogHead">' +
    `<ellipse cx="-29" cy="-17" rx="15" ry="11.5" fill="${tan}"/><path d="M-40 -27Q-30 -31 -20 -27" stroke="${tanDark}" stroke-width="2" fill="none" opacity=".4"/>` +
    `<path d="M-37 -20C-46 -20 -57 -16 -57 -11C-57 -6 -50 -4 -42 -5C-36 -6 -32 -9 -32 -13Z" fill="${white}"/>` +
    `<path d="M-35 -18Q-30 -25 -27 -28" stroke="${white}" stroke-width="3.5" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="-55.5" cy="-13" rx="3.6" ry="2.8" fill="${INK}"/><circle cx="-56.5" cy="-14" r=".9" fill="#fff" opacity=".6"/>` +
    `<path d="M-54 -7.5Q-48 -5.5 -42 -6.5" stroke="${shade}" stroke-width="1.2" fill="none" stroke-linecap="round"/>` +
    `<path id="eyeClosed" d="M-35 -21q3.5 2.5 7 0" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle id="eyeOpen" cx="-31.5" cy="-20.5" r="2.1" fill="${INK}" opacity="0"/>` +
    `<path d="M-24 -26C-14 -26 -11 -12 -14 -2C-16 4 -25 5 -28 -1C-31 -9 -30 -20 -24 -26Z" fill="${tanDark}"/>` +
    '<path d="M-23 -22C-19 -14 -19 -6 -23 0" stroke="#7a431b" stroke-width="1.5" fill="none" opacity=".5" stroke-linecap="round"/>' +
    '</g></g>' +
    '<path d="M-68 0Q0 36 68 0Q0 24 -68 0Z" fill="#7d1b2e"/>' +
    `<path id="zzz" d="M-62 -40h6l-6 7h6M-72 -54h8l-8 9h8M-84 -70h10l-10 11h10" stroke="${SNOW}" stroke-opacity=".8" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<g transform="translate(-44 -80) scale(.7)"><path id="dogHeart" d="${HEART}" fill="${BERRY}" opacity="0"/></g>` +
    hint(-6, -20, 58) +
    '</g>'
  );
}

/** Warm light from the fire, the lamp-off dimmer and a soft vignette, over everything. @param {Layout} L */
export function overlays(L) {
  return (
    `<rect id="warmth" width="${L.w}" height="${L.h}" fill="url(#warmth)" opacity=".14" pointer-events="none"/>` +
    `<rect id="dark" width="${L.w}" height="${L.h}" fill="#12040a" opacity="0" pointer-events="none"/>` +
    `<rect width="${L.w}" height="${L.h}" fill="url(#vig)" pointer-events="none"/>`
  );
}
