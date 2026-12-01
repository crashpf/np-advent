// @ts-check
import { DAYS } from './days.js';
import { formatDay, daysUntil } from './clock.js';
import { load, save } from './storage.js';
import { KEYS } from './config.js';
import { seeded, HEART } from './svg.js';

/** @typedef {import('./clock.js').Clock} Clock */

/**
 * @typedef {object} CalendarUI
 * @property {HTMLElement} card  the framed card; the artwork is measured against it
 * @property {HTMLElement} doors  grid the doors are rendered into
 * @property {HTMLElement} letter
 * @property {HTMLElement} dots
 * @property {HTMLElement} progress
 * @property {HTMLElement} panel
 */

const HEART_ICON = `<svg viewBox="0 0 24 22" aria-hidden="true"><path fill="currentColor" d="${HEART}"/></svg>`;
const GIFT_ICON =
  '<svg class="gift" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 18c-4-10-16-12-16-4 0 5 9 5 16 4zm0 0c4-10 16-12 16-4 0 5-9 5-16 4z" fill="none" stroke="#c8243b" stroke-width="4" stroke-linejoin="round"/>' +
  '<rect x="8" y="20" width="48" height="12" rx="3" fill="#c8243b"/><rect x="12" y="32" width="40" height="26" rx="3" fill="#e0344c"/><rect x="28" y="20" width="8" height="38" fill="#f5c451"/></svg>';

/**
 * Twenty-four doors in a fixed shuffled order, the letter beside them and the
 * progress dots.
 * @param {CalendarUI} ui
 * @param {Clock} clock
 */
export function createCalendar(ui, clock) {
  const { card, doors, letter, dots, progress, panel } = ui;
  const { today } = clock;

  const stored = load(KEYS.opened);
  /** @type {Set<number>} */
  const opened = new Set(Array.isArray(stored) ? stored.filter((d) => Number.isInteger(d) && d >= 1 && d <= today) : []);
  const remember = () => save(KEYS.opened, [...opened]);

  const rnd = seeded(20261224);
  const order = Array.from({ length: 24 }, (_, i) => i + 1);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  /** @param {number} d */
  const state = (d) => (d > today ? 'locked' : opened.has(d) ? 'open' : 'ready');
  /** @param {number} d */
  const label = (d) => `Day ${d}, ${d > today ? `opens ${formatDay(clock, d)}` : opened.has(d) ? 'opened' : 'ready to open'}`;

  doors.innerHTML = order
    .map(
      (d, i) =>
        `<button type="button" class="cell ${state(d)}${d === today ? ' today' : ''}${i % 5 === 1 ? ' arch' : ''}" id="door-${d}" data-d="${d}" style="--k:${i}" aria-label="${label(d)}">` +
        `<span class="inside">${HEART_ICON}<b>${d}</b></span>` +
        `<span class="door"><span class="face"><span class="tag">${d}</span></span><span class="back"></span></span></button>`,
    )
    .join('');
  const cells = /** @type {HTMLElement[]} */ ([...doors.querySelectorAll('.cell')]);

  /** Print the living room onto the doors. @param {string} svg */
  function setArtwork(svg) {
    card.style.setProperty('--scene', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  }

  /** Line each door's slice of the picture up with the room behind it. */
  function align() {
    card.style.setProperty('--sw', `${card.clientWidth}px`);
    card.style.setProperty('--sh', `${card.clientHeight}px`);
    const ox = doors.offsetLeft;
    const oy = doors.offsetTop;
    for (const c of cells) {
      c.style.setProperty('--x', `${-(ox + c.offsetLeft)}px`);
      c.style.setProperty('--y', `${-(oy + c.offsetTop)}px`);
    }
  }

  function drawDots() {
    dots.innerHTML = Array.from({ length: 24 }, (_, i) => `<i class="${opened.has(i + 1) ? 'on' : ''}${i + 1 === today ? ' now' : ''}"></i>`).join('');
    progress.textContent = `${opened.size} of 24 doors opened`;
  }

  /** @param {string} html */
  function write(html) {
    letter.innerHTML = html;
    letter.classList.remove('fresh');
    void letter.offsetWidth;
    letter.classList.add('fresh');
    drawDots();
  }

  /** On narrow screens the letter sits below the calendar, so bring it into view. */
  function revealLetter() {
    if (!matchMedia('(max-width: 1079px)').matches) return;
    if (panel.getBoundingClientRect().top < innerHeight - 140) return;
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => panel.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'nearest' }), smooth ? 700 : 0);
  }

  /** @param {number} d */
  function show(d) {
    const day = DAYS[d - 1];
    for (const c of cells) c.classList.toggle('shown', c.dataset.d === String(d));
    write(`<p class="when">${formatDay(clock, d)}</p><h2>${day.title}</h2><p class="note">${day.note}</p><p class="sign">xo</p>`);
  }

  /** @param {number} d */
  function notYet(d) {
    const n = daysUntil(clock, d);
    write(`<p class="when">Door ${d}</p><h2>Not yet!</h2><p class="note">This one opens on ${formatDay(clock, d)}. ${n} more ${n === 1 ? 'sleep' : 'sleeps'} to go.</p>`);
  }

  function welcome() {
    if (today === 0) {
      write(`${GIFT_ICON}<h2>Almost time</h2><p class="note">The first door opens on ${formatDay(clock, 1)}.</p>`);
      return;
    }
    const missed = Array.from({ length: today - 1 }, (_, i) => i + 1).filter((d) => !opened.has(d)).length;
    const extra = missed
      ? ` ${missed} earlier ${missed === 1 ? 'door is' : 'doors are'} still closed too.`
      : ' A new door unlocks every day until Christmas Eve.';
    write(`${GIFT_ICON}<p class="when">${formatDay(clock, today)}</p><h2>Door ${today} is waiting</h2><p class="note">Find the gold ${today} on the calendar and open it together.${extra}</p>`);
  }

  doors.addEventListener('click', (e) => {
    const c = e.target instanceof Element ? e.target.closest('.cell') : null;
    if (!(c instanceof HTMLElement)) return;
    const d = Number(c.dataset.d);
    if (d > today) {
      c.classList.remove('shake');
      void c.offsetWidth;
      c.classList.add('shake');
      notYet(d);
    } else {
      if (!opened.has(d)) {
        opened.add(d);
        remember();
        c.classList.replace('ready', 'open');
        c.setAttribute('aria-label', label(d));
      }
      show(d);
    }
    revealLetter();
  });
  doors.addEventListener('animationend', (e) => {
    const c = e.target instanceof Element ? e.target.closest('.cell') : null;
    c?.classList.remove('shake');
  });

  if (opened.has(today)) show(today);
  else welcome();

  return { setArtwork, align };
}
