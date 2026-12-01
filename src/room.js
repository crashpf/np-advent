// @ts-check
import { load, save } from './storage.js';
import { KEYS } from './config.js';
import { setOpacity } from './dom.js';
import { flameScale, MAX_LOGS } from './objects.js';

/** @typedef {'warm' | 'twinkle' | 'colour' | 'off'} LightMode */
/** @typedef {'office' | 'special' | 'off'} Channel */
/** @typedef {'idle' | 'brewing' | 'ready'} Brew */
/** @typedef {'fire' | 'coffee' | 'lights' | 'lamp' | 'tv' | 'dog' | 'couple'} Action */

/** @type {readonly LightMode[]} */
const LIGHT_MODES = ['warm', 'twinkle', 'colour', 'off'];
/** @type {readonly Channel[]} */
const CHANNELS = ['office', 'special', 'off'];
/** @type {readonly Action[]} */
const ACTIONS = ['fire', 'coffee', 'lights', 'lamp', 'tv', 'dog', 'couple'];

const BURN_MS = 45_000; // how long one log lasts
const BREW_MS = 3_200;
const NAP_MS = 3_400;
const SIP = 1 / 3;

const LINES = {
  fire: ['The log catches with a crackle.', 'Sparks fly up the chimney.', 'That one smells like pine.', 'The fire settles in nicely.'],
  fireFull: "The fire is roaring. Any more and you'll need to open a window.",
  fireOut: 'The fire has burned down to embers. Add a log?',
  brewing: 'Grinding, tamping, brewing. Two coffees coming up.',
  stillBrewing: 'Nearly there…',
  sip: ['Mmm. Perfect.', 'Exactly how you like it.'],
  lastSip: 'Last sip. Make it count.',
  empty: 'Both cups empty. Another round?',
  /** @type {Record<LightMode, string>} */
  lights: {
    warm: 'Warm white lights. Classic.',
    twinkle: 'Twinkle mode. Very festive.',
    colour: "Colourful lights, like at your grandparents' house.",
    off: 'Fairy lights off. Just the fire now.',
  },
  lampOn: 'Lamp on. Reading light restored.',
  lampOff: 'Lamp off. Much cosier.',
  /** @type {Record<Channel, string>} */
  tv: {
    office: 'Back to the office.',
    special: 'Ooh, the Christmas episode.',
    off: 'TV off. Just the two of you and the fire.',
  },
  dog: ['The beagle opens one eye, wags twice and goes back to sleep.', 'A sleepy tail wag. Someone is dreaming about cookies.', 'Belly rub accepted. Nap resumed.'],
  couple: ['Head on shoulder. Best seat in the house.', 'Cosy.', 'Five more minutes. Then another episode.'],
};

/** @template T @param {readonly T[]} list @returns {T} */
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** @template {string} T @param {readonly T[]} list @param {unknown} value @returns {value is T} */
const oneOf = (list, value) => typeof value === 'string' && /** @type {readonly string[]} */ (list).includes(value);

/** @template T @param {readonly T[]} list @param {T} current @returns {T} */
const next = (list, current) => list[(list.indexOf(current) + 1) % list.length];

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Everything you can do in the living room. The SVG can be swapped (landscape
 * or portrait) at any time; `attach()` re-applies the current state to it.
 */
export class Room {
  /** @type {SVGSVGElement | null} */
  svg = null;
  logs = 2;
  /** @type {Brew} */
  brew = 'idle';
  /** how full the two cups are, 0 to 1 */
  cup = 0;
  /** @type {LightMode} */
  lights = 'warm';
  lampOn = true;
  /** @type {Channel} */
  channel = 'office';
  /** rounds of coffee brewed, kept between visits */
  coffees = 0;
  /** @type {number | undefined} */
  napTimer = undefined;
  /** @type {number | undefined} */
  loveTimer = undefined;

  /**
   * @param {{ controls: HTMLElement, say: HTMLElement, onUse?: () => void }} ui
   */
  constructor(ui) {
    this.ui = ui;
    this.restore();
    ui.controls.addEventListener('click', (e) => this.handle(e));
    window.setInterval(() => this.burn(), BURN_MS);
    this.render();
  }

  /** @param {SVGSVGElement} svg */
  attach(svg) {
    this.svg = svg;
    svg.addEventListener('click', (e) => this.handle(e));
    this.render();
  }

  restore() {
    const saved = load(KEYS.room);
    if (!saved || typeof saved !== 'object') return;
    const s = /** @type {Record<string, unknown>} */ (saved);
    if (oneOf(LIGHT_MODES, s.lights)) this.lights = s.lights;
    if (oneOf(CHANNELS, s.channel)) this.channel = s.channel;
    if (typeof s.lampOn === 'boolean') this.lampOn = s.lampOn;
    if (typeof s.coffees === 'number' && Number.isFinite(s.coffees)) this.coffees = Math.max(0, Math.floor(s.coffees));
  }

  persist() {
    save(KEYS.room, { lights: this.lights, channel: this.channel, lampOn: this.lampOn, coffees: this.coffees });
  }

  /** @param {Event} e */
  handle(e) {
    const target = e.target instanceof Element ? e.target.closest('[data-act]') : null;
    const act = target?.getAttribute('data-act');
    if (oneOf(ACTIONS, act)) this.act(act);
  }

  /** @param {Action} action */
  act(action) {
    this.ui.onUse?.();
    switch (action) {
      case 'fire': return this.addLog();
      case 'coffee': return this.coffee();
      case 'lights': return this.cycleLights();
      case 'lamp': return this.toggleLamp();
      case 'tv': return this.cycleChannel();
      case 'dog': return this.petDog();
      case 'couple': return this.cuddle();
    }
  }

  /** @param {string} text */
  say(text) {
    this.ui.say.textContent = text;
  }

  addLog() {
    if (this.logs >= MAX_LOGS) return this.say(LINES.fireFull);
    this.logs += 1;
    this.render();
    this.dropLog(this.logs - 1);
    this.sparks();
    this.say(pick(LINES.fire));
  }

  burn() {
    if (this.logs === 0) return;
    this.logs -= 1;
    this.render();
    if (this.logs === 0) this.say(LINES.fireOut);
  }

  /** Make the newest log fall into place. @param {number} index */
  dropLog(index) {
    const el = this.svg?.querySelectorAll('.log')[index];
    if (!(el instanceof SVGElement)) return;
    el.classList.remove('drop');
    void el.getBoundingClientRect();
    el.classList.add('drop');
  }

  sparks() {
    const host = this.svg?.querySelector('#sparks');
    if (!host || reducedMotion()) return;
    for (let i = 0; i < 9; i++) {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('class', 'spark');
      c.setAttribute('cx', (Math.random() * 40 - 20).toFixed(1));
      c.setAttribute('r', (1 + Math.random() * 1.6).toFixed(1));
      c.setAttribute('fill', Math.random() < 0.5 ? '#ffd36b' : '#ff9a3c');
      c.style.setProperty('--dx', `${(Math.random() * 30 - 15).toFixed(1)}px`);
      c.style.setProperty('--dy', `${(-40 - Math.random() * 40).toFixed(1)}px`);
      c.style.animationDelay = `${(Math.random() * 0.2).toFixed(2)}s`;
      c.addEventListener('animationend', () => c.remove());
      host.append(c);
    }
  }

  coffee() {
    if (this.brew === 'brewing') return this.say(LINES.stillBrewing);
    if (this.brew === 'idle') {
      this.brew = 'brewing';
      this.cup = 1;
      this.render();
      this.say(LINES.brewing);
      window.setTimeout(() => {
        this.brew = 'ready';
        this.coffees += 1;
        this.persist();
        this.render();
        this.say(`Two coffees, ready. That's ${this.coffees} ${this.coffees === 1 ? 'round' : 'rounds'} so far.`);
      }, BREW_MS);
      return;
    }
    this.cup = Math.max(0, Math.round((this.cup - SIP) * 100) / 100);
    if (this.cup < 0.05) {
      this.cup = 0;
      this.brew = 'idle';
      this.say(LINES.empty);
    } else {
      this.say(this.cup < 0.5 ? LINES.lastSip : pick(LINES.sip));
    }
    this.render();
  }

  cycleLights() {
    this.lights = next(LIGHT_MODES, this.lights);
    this.persist();
    this.render();
    this.say(LINES.lights[this.lights]);
  }

  toggleLamp() {
    this.lampOn = !this.lampOn;
    this.persist();
    this.render();
    this.say(this.lampOn ? LINES.lampOn : LINES.lampOff);
  }

  cycleChannel() {
    this.channel = next(CHANNELS, this.channel);
    this.persist();
    this.render();
    this.say(LINES.tv[this.channel]);
  }

  petDog() {
    const svg = this.svg;
    if (!svg) return;
    window.clearTimeout(this.napTimer);
    svg.classList.remove('dog-awake');
    void svg.getBoundingClientRect();
    svg.classList.add('dog-awake');
    this.say(pick(LINES.dog));
    this.napTimer = window.setTimeout(() => svg.classList.remove('dog-awake'), NAP_MS);
  }

  cuddle() {
    const svg = this.svg;
    if (!svg) return;
    window.clearTimeout(this.loveTimer);
    svg.classList.remove('love');
    void svg.getBoundingClientRect();
    svg.classList.add('love');
    this.say(pick(LINES.couple));
    this.loveTimer = window.setTimeout(() => svg.classList.remove('love'), 1800);
  }

  /** Push the current state into the SVG and the buttons. */
  render() {
    const svg = this.svg;
    if (svg) {
      for (const mode of LIGHT_MODES) svg.classList.toggle(`lights-${mode}`, mode === this.lights);
      svg.classList.toggle('lamp-off', !this.lampOn);
      svg.classList.toggle('tv-special', this.channel === 'special');
      svg.classList.toggle('tv-off', this.channel === 'off');
      svg.classList.toggle('coffee-brewing', this.brew === 'brewing');
      svg.classList.toggle('coffee-ready', this.brew === 'ready');
      svg.style.setProperty('--cup', String(this.cup));
      svg.querySelectorAll('.log').forEach((el, i) => {
        if (el instanceof SVGElement) el.style.opacity = i < this.logs ? '1' : '0';
      });
      const flames = svg.querySelector('#flames');
      if (flames instanceof SVGElement) flames.style.transform = `scale(${flameScale(this.logs)})`;
      setOpacity(svg, '#fireGlow', 0.1 + this.logs * 0.13);
      setOpacity(svg, '#warmth', this.logs * 0.07);
      setOpacity(svg, '#embers', this.logs ? 0.75 : 0.3);
    }

    const { controls } = this.ui;
    const meter = controls.querySelector('[data-meter]');
    if (meter) {
      meter.innerHTML = Array.from({ length: MAX_LOGS }, (_, i) => `<i class="${i < this.logs ? 'on' : ''}"></i>`).join('');
      meter.setAttribute('aria-label', `Fire: ${this.logs} of ${MAX_LOGS} logs`);
    }
    /** @param {string} name @param {string} text */
    const label = (name, text) => {
      const el = controls.querySelector(`[data-label="${name}"]`);
      if (el) el.textContent = text;
    };
    label('coffee', this.brew === 'idle' ? 'Brew coffee' : this.brew === 'brewing' ? 'Brewing…' : 'Take a sip');
    label('lights', `Lights: ${this.lights}`);
    label('lamp', `Lamp: ${this.lampOn ? 'on' : 'off'}`);
    label('tv', this.channel === 'off' ? 'Turn the TV on' : 'Change channel');
    const coffeeButton = controls.querySelector('[data-act="coffee"]');
    coffeeButton?.setAttribute('aria-disabled', String(this.brew === 'brewing'));
  }
}
