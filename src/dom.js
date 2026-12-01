// @ts-check
/**
 * Find a required element, failing loudly if the markup and code drift apart.
 * @param {string} selector
 * @param {ParentNode} [root]
 * @returns {HTMLElement}
 */
export function $(selector, root = document) {
  const el = root.querySelector(selector);
  if (!(el instanceof HTMLElement)) throw new Error(`Missing element: ${selector}`);
  return el;
}

/**
 * Set an SVG element's opacity through its style, which wins over the
 * resting value written as an attribute.
 * @param {ParentNode} root
 * @param {string} selector
 * @param {number} value
 */
export function setOpacity(root, selector, value) {
  const el = root.querySelector(selector);
  if (el instanceof SVGElement) el.style.opacity = String(Math.max(0, Math.min(1, value)));
}
