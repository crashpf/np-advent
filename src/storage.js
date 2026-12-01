// @ts-check
/**
 * Tiny wrapper around localStorage that never throws. Storage can be missing
 * (private browsing, sandboxed frames), in which case the page simply forgets.
 */

/** @param {string} key @returns {unknown} the parsed value, or undefined */
export function load(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/** @param {string} key @param {unknown} value */
export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable: carry on without remembering.
  }
}
