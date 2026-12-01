// @ts-check
import { $ } from './dom.js';
import { makeClock, sleepsToChristmas } from './clock.js';
import { pickLayout } from './layouts.js';
import { buildScene } from './scene.js';
import { createCalendar } from './calendar.js';
import { Room } from './room.js';

/** @typedef {import('./layouts.js').Layout} Layout */

const clock = makeClock();

// Countdown in the header.
const sleeps = sleepsToChristmas(clock);
const sleepsNumber = $('#sleeps');
const sleepsLabel = $('#sleepsLabel');
if (sleeps === 0) {
  sleepsNumber.hidden = true;
  sleepsLabel.innerHTML = 'Merry<br>Christmas!';
} else {
  sleepsNumber.textContent = String(sleeps);
  sleepsLabel.innerHTML = `${sleeps === 1 ? 'sleep' : 'sleeps'} till<br>Christmas`;
}

const card = $('#card');
const roomHost = $('#roomHost');
const doors = $('#doors');
const roomControls = $('#roomControls');

const calendar = createCalendar(
  { card, doors, letter: $('#letter'), dots: $('#dots'), progress: $('#progText'), panel: $('#panel') },
  clock,
);
const room = new Room({ controls: roomControls, say: $('#say'), onUse: () => card.classList.remove('hinting') });

// Draw the room to fit the card: landscape on wide screens, portrait on phones.
/** @type {Layout | null} */
let layout = null;
function fit() {
  const wanted = pickLayout(card.clientWidth, card.clientHeight);
  if (wanted !== layout) {
    layout = wanted;
    const svg = buildScene(wanted, room.logs);
    roomHost.innerHTML = svg;
    calendar.setArtwork(svg);
    const el = roomHost.querySelector('svg');
    if (el instanceof SVGSVGElement) {
      el.id = 'room';
      room.attach(el);
    }
  }
  calendar.align();
}
const cardObserver = new ResizeObserver(fit);
cardObserver.observe(card);
fit();
requestAnimationFrame(() => requestAnimationFrame(() => card.classList.remove('boot')));

// Calendar / living room switch. #room in the address opens straight into the room.
const tabCalendar = $('#tabCalendar');
const tabRoom = $('#tabRoom');
let hinted = false;

/** @param {boolean} inRoom */
function setView(inRoom) {
  card.classList.toggle('mode-room', inRoom);
  doors.inert = inRoom;
  roomControls.hidden = !inRoom;
  tabCalendar.setAttribute('aria-selected', String(!inRoom));
  tabRoom.setAttribute('aria-selected', String(inRoom));
  tabCalendar.tabIndex = inRoom ? -1 : 0;
  tabRoom.tabIndex = inRoom ? 0 : -1;
  if (inRoom && !hinted) {
    hinted = true;
    card.classList.add('hinting');
    window.setTimeout(() => card.classList.remove('hinting'), 8000);
  }
}

/** @param {boolean} inRoom */
function go(inRoom) {
  setView(inRoom);
  try {
    history.replaceState(null, '', inRoom ? '#room' : location.pathname + location.search);
  } catch {
    // Some embedded viewers block history changes; the switch still works.
  }
}

tabCalendar.addEventListener('click', () => go(false));
tabRoom.addEventListener('click', () => go(true));
$('#tabs').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const inRoom = e.key === 'ArrowRight';
  go(inRoom);
  (inRoom ? tabRoom : tabCalendar).focus();
});
window.addEventListener('hashchange', () => setView(location.hash === '#room'));
setView(location.hash === '#room');
