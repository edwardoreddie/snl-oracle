import { SITE_DOMAIN, SITE_TITLE, seasonPageTitle } from "../logic.js";
import { PREVIEW } from "./preview.js";

/* ============================================================
   WHERE A RESULT LIVES

   A result is /s/32?a=pretape: the season, then the type. Each
   season has a page of its own at that path (vite.config.js writes
   them at build time) so a link pasted into a chat or a post shows
   that season's picture instead of the generic one.

   Links from before December 2026 look like /?s=32&a=pretape. They
   still open; they just get the generic picture.
   ============================================================ */

export function resultPath(season, typeId) {
  return `/s/${season}${typeId ? `?a=${encodeURIComponent(typeId)}` : ""}`;
}

// The season and type an address is pointing at, in either form.
export function readResultAddress() {
  if (typeof window === "undefined") return { season: null, typeId: null };
  const params = new URLSearchParams(window.location.search);
  const fromPath = window.location.pathname.match(/^\/s\/(\d{1,3})\/?$/);
  const season = parseInt(fromPath ? fromPath[1] : params.get("s") || "", 10);
  return { season: Number.isFinite(season) ? season : null, typeId: params.get("a") };
}

// Rewrites the address without adding a history entry. Some embedded frames
// refuse this, and the quiz works fine without it.
function replace(url) {
  if (typeof window === "undefined") return;
  try {
    window.history.replaceState({}, "", url);
  } catch (e) { /* embedded preview */ }
}

// The tab is named for the season in the address. Someone who arrives on a
// friend's link and then takes the quiz should not keep the friend's season up there.
const nameTab = (title) => { if (typeof document !== "undefined") document.title = title; };

// A preview copy is one file with no pages of its own, so it keeps to the query string.
export function setResultAddress(season, typeId) {
  if (typeof window === "undefined") return;
  if (PREVIEW) replace(`${window.location.pathname}?s=${season}${typeId ? `&a=${encodeURIComponent(typeId)}` : ""}`);
  else replace(resultPath(season, typeId));
  nameTab(seasonPageTitle(season));
}

export function clearAddress() {
  if (typeof window === "undefined") return;
  replace(PREVIEW ? window.location.pathname : "/");
  nameTab(SITE_TITLE);
}

// Share links always point at the real site, wherever this copy is running.
// Local development is the exception, so a link can be tested before it ships.
export function shareOrigin() {
  if (typeof window !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) {
    return window.location.origin;
  }
  return `https://${SITE_DOMAIN}`;
}
