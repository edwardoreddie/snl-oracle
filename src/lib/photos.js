import { useEffect, useState } from "react";

/* ============================================================
   CAST PHOTOS FROM WIKIPEDIA

   Asks Wikipedia for each cast member's page image, keeps only the
   freely licensed ones, and falls back to a monogram for everyone
   else.

   Two guards against showing the wrong person:
   1. Each page comes back with a one-line description ("American
      comedian", "Scottish snooker player"). A photo is only used
      when that line sounds like a performer. The plain page for
      "John Higgins" is the snooker champion, not the Please Don't
      Destroy writer.
   2. Anyone who came up empty gets a second try under
      "Name (comedian)".

   This does not work inside the claude.ai artifact preview, which
   blocks outside requests. It works on localhost and on Vercel.
   ============================================================ */

const API = "https://en.wikipedia.org/w/api.php";
const PERFORMER = /comedian|comic|actor|actress|writer|humorist|impression|performer|musician|singer|filmmaker|director|producer|television|broadcaster|presenter|satirist|entertainer|puppeteer|voice/i;

export function isPermissiveLicense(rawLicense) {
  if (!rawLicense) return false;
  const norm = String(rawLicense).toLowerCase().replace(/[-_]/g, " ");
  return (
    norm.includes("cc by") ||
    norm.includes("cc0") ||
    norm.includes("public domain") ||
    norm.includes("pdm") ||
    norm.includes("free art") ||
    norm.includes("no restrictions") ||
    norm === "pd" ||
    norm.startsWith("pd ")
  );
}

async function getJson(params) {
  const query = Object.entries({ action: "query", format: "json", origin: "*", ...params })
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join("&");
  const res = await fetch(`${API}?${query}`);
  if (!res.ok) throw new Error(`Wikipedia answered ${res.status}`);
  return res.json();
}

// pairs: [{ name, title }]. Returns { name: thumbnailUrl } for the ones that pass both checks.
async function lookUp(pairs) {
  if (pairs.length === 0) return {};
  const first = await getJson({
    titles: pairs.map((p) => p.title).join("|"),
    prop: "pageimages|description",
    piprop: "name|thumbnail",
    pithumbsize: 240,
    redirects: 1,
  });
  const q = first?.query || {};
  // Wikipedia may normalize or redirect a title. Follow each one back to the name we asked for.
  const nameFor = {};
  pairs.forEach((p) => { nameFor[p.title] = p.name; });
  [...(q.normalized || []), ...(q.redirects || [])].forEach((r) => {
    if (nameFor[r.from]) nameFor[r.to] = nameFor[r.from];
  });

  const found = [];
  Object.values(q.pages || {}).forEach((page) => {
    const name = nameFor[page.title];
    if (!name || !page.thumbnail?.source || !page.pageimage) return;
    if (page.description && !PERFORMER.test(page.description)) return;
    found.push({ name, file: page.pageimage, thumb: page.thumbnail.source });
  });
  if (found.length === 0) return {};

  const second = await getJson({
    titles: found.map((f) => `File:${f.file}`).join("|"),
    prop: "imageinfo",
    iiprop: "extmetadata",
  });
  const licenseFor = {};
  Object.values(second?.query?.pages || {}).forEach((page) => {
    const meta = page?.imageinfo?.[0]?.extmetadata || {};
    const file = (page.title || "").replace(/^File:/, "").replace(/ /g, "_");
    licenseFor[file] = meta.License?.value || meta.LicenseShortName?.value || "";
  });

  const photos = {};
  found.forEach(({ name, file, thumb }) => {
    if (isPermissiveLicense(licenseFor[file.replace(/ /g, "_")] || "")) photos[name] = thumb;
  });
  return photos;
}

const inBatches = (list, size) => {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
};

export function useWikipediaPhotos(names, enabled) {
  const [photos, setPhotos] = useState({});
  const [status, setStatus] = useState("idle"); // idle | loading | done | failed

  useEffect(() => {
    if (!enabled || names.length === 0) return undefined;
    let cancelled = false;
    setStatus("loading");

    (async () => {
      const have = {};
      let anyWorked = false;
      const run = async (pairs) => {
        const results = await Promise.all(
          inBatches(pairs, 40).map((batch) => lookUp(batch).then((r) => { anyWorked = true; return r; }).catch(() => ({})))
        );
        results.forEach((r) => Object.assign(have, r));
        if (!cancelled && Object.keys(have).length > 0) setPhotos({ ...have });
      };
      await run(names.map((name) => ({ name, title: name })));
      const missing = names.filter((name) => !have[name]);
      if (anyWorked && missing.length > 0) {
        await run(missing.map((name) => ({ name, title: `${name} (comedian)` })));
      }
      if (!cancelled) setStatus(anyWorked ? "done" : "failed");
    })();

    return () => { cancelled = true; };
    // The list of names never changes after load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  return { photos, status };
}

export const initials = (name) => name.split(" ").map((part) => part[0]).slice(0, 2).join("");

// A steady color per name, for the monogram tiles.
export function nameHue(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return Math.abs(h) % 360;
}
