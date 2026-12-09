import { SITE_DOMAIN } from "../logic.js";

// Rewrites the query string without adding a history entry. Some embedded
// frames refuse this, and the quiz works fine without it.
export function setAddress(search = "") {
  if (typeof window === "undefined") return;
  try {
    window.history.replaceState({}, "", `${window.location.pathname}${search}`);
  } catch (e) { /* embedded preview */ }
}

// Share links always point at the real site, wherever this copy is running.
// Local development is the exception, so a link can be tested before it ships.
export function shareOrigin() {
  if (typeof window !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) {
    return window.location.origin;
  }
  return `https://${SITE_DOMAIN}`;
}
