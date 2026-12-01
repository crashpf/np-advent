// @ts-check
/**
 * Everything date-related, worked out once from the viewer's local time.
 * @typedef {object} Clock
 * @property {number} year
 * @property {number} month  0-based, so December is 11
 * @property {number} date
 * @property {number} today  highest door that may be opened: 0 in November, 24 after Christmas Eve
 * @property {number} calYear  the year whose December this calendar belongs to
 * @property {Date} midnight  start of the viewer's current day
 */

const DAY_MS = 86_400_000;

/** @param {Date} [now] @returns {Clock} */
export function makeClock(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();
  return {
    year,
    month,
    date,
    today: month === 11 ? Math.min(date, 24) : month === 10 ? 0 : 24,
    calYear: month >= 10 ? year : year - 1,
    midnight: new Date(year, month, date),
  };
}

/** "Tuesday 1 December" @param {Clock} clock @param {number} day */
export const formatDay = (clock, day) =>
  new Date(clock.calYear, 11, day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

/** Whole days from today until the given December day. @param {Clock} clock @param {number} day */
export const daysUntil = (clock, day) =>
  Math.round((new Date(clock.calYear, 11, day).getTime() - clock.midnight.getTime()) / DAY_MS);

/** Sleeps until the next Christmas Day; 0 on Christmas Day itself. @param {Clock} clock */
export function sleepsToChristmas(clock) {
  const year = clock.month === 11 && clock.date > 25 ? clock.year + 1 : clock.year;
  return Math.round((new Date(year, 11, 25).getTime() - clock.midnight.getTime()) / DAY_MS);
}
