/* ============================================================
   EASTER EGGS

   Small things a fan finds by accident. None of them change the
   result. Keep each one true: a wrong fact here is worse than no
   egg at all.
   ============================================================ */

import { ALL_CAST } from "./cast.js";

// 1. THE RUNNING ORDER. The quiz is nine questions and an episode is about nine
// segments, so each card carries the slot it would have on the night. The first
// card is the cold open at 11:30 and the last is the 12:55 sketch, which is the
// slot the "10-to-1" lane is named after.
export const RUNDOWN = [
  { slot: "Cold open", time: "11:30" },
  { slot: "Monologue", time: "11:38" },
  { slot: "First sketch", time: "11:47" },
  { slot: "Second sketch", time: "11:56" },
  { slot: "Musical guest", time: "12:07" },
  { slot: "Weekend Update", time: "12:16" },
  { slot: "Third sketch", time: "12:31" },
  { slot: "Musical guest", time: "12:43" },
  { slot: "Ten to one", time: "12:55" },
];
export const GOODNIGHTS = { slot: "Goodnights", time: "1:00" };

// 2. CHARACTERS IN THE CAST SEARCH. Type a character and the search finds who
// played them. `keys` are lowercase. A key under five letters only fires when it
// is the whole search. A real cast name always wins: "chris" finds the Chrises,
// not a line about Christopher Walken. The lines state the fact and stop. No
// catchphrases: the egg is that the search knows.
export const CHARACTERS = [
  { keys: ["stefon", "herb welch", "vinny vedecci"], who: ["Bill Hader"] },
  { keys: ["church lady", "church chat"], who: ["Dana Carvey"] },
  { keys: ["garth and kat"], who: ["Fred Armisen", "Kristen Wiig"], line: "Garth and Kat are Fred Armisen and Kristen Wiig, making it up as they go." },
  { keys: ["wayne", "waynes world", "wayne's world", "garth"], who: ["Mike Myers", "Dana Carvey"], line: "Wayne is Mike Myers. Garth is Dana Carvey." },
  { keys: ["linda richman", "coffee talk", "dieter", "sprockets"], who: ["Mike Myers"] },
  { keys: ["hans", "franz", "hans and franz"], who: ["Dana Carvey", "Kevin Nealon"], line: "Hans is Dana Carvey. Franz is Kevin Nealon." },
  { keys: ["matt foley", "van down by the river"], who: ["Chris Farley"] },
  { keys: ["opera man", "operaman", "canteen boy", "cajun man"], who: ["Adam Sandler"] },
  { keys: ["mary katherine gallagher", "sally o'malley", "sally omalley"], who: ["Molly Shannon"] },
  { keys: ["mango", "mr. peepers", "mr peepers"], who: ["Chris Kattan"] },
  { keys: ["ladies man", "leon phelps"], who: ["Tim Meadows"] },
  { keys: ["debbie downer"], who: ["Rachel Dratch"] },
  { keys: ["target lady", "gilly", "dooneese", "penelope"], who: ["Kristen Wiig"] },
  { keys: ["macgruber", "falconer", "tim calhoun"], who: ["Will Forte"] },
  { keys: ["fericito", "nicholas fehn"], who: ["Fred Armisen"] },
  { keys: ["drunk uncle"], who: ["Bobby Moynihan"] },
  { keys: ["roseanne roseannadanna", "roseannadanna", "emily litella", "lisa loopner"], who: ["Gilda Radner"] },
  { keys: ["samurai"], who: ["John Belushi"] },
  { keys: ["blues brothers", "jake and elwood"], who: ["John Belushi", "Dan Aykroyd"], line: "Jake is John Belushi. Elwood is Dan Aykroyd." },
  { keys: ["coneheads", "conehead", "beldar"], who: ["Dan Aykroyd", "Jane Curtin", "Laraine Newman"], line: "The Coneheads are Dan Aykroyd, Jane Curtin, and Laraine Newman." },
  { keys: ["land shark", "landshark"], who: ["Chevy Chase"] },
  { keys: ["nick the lounge singer", "lounge singer"], who: ["Bill Murray"] },
  { keys: ["buckwheat", "gumby", "mister robinson", "mr. robinson", "mr robinson", "velvet jones"], who: ["Eddie Murphy"] },
  { keys: ["father guido sarducci", "sarducci"], who: ["Don Novello"] },
  { keys: ["stuart smalley"], who: ["Al Franken"] },
  { keys: ["unfrozen caveman lawyer", "caveman lawyer", "anal retentive chef"], who: ["Phil Hartman"] },
  { keys: ["ed grimley"], who: ["Martin Short"] },
  { keys: ["fernando"], who: ["Billy Crystal"] },
  { keys: ["master thespian", "pathological liar", "tommy flanagan"], who: ["Jon Lovitz"] },
  { keys: ["domingo"], who: ["Marcello Hernández"] },
  { keys: ["spartan cheerleaders", "cheerleaders"], who: ["Will Ferrell", "Cheri Oteri"], line: "The Spartan Cheerleaders are Will Ferrell and Cheri Oteri." },
  { keys: ["roxbury"], who: ["Will Ferrell", "Chris Kattan"], line: "The Roxbury Guys are Will Ferrell and Chris Kattan." },
  { keys: ["cowbell", "gene frenkle"], who: ["Will Ferrell"], line: "The cowbell player is Will Ferrell." },
  { keys: ["trebek"], who: ["Will Ferrell"], line: "That Trebek is Will Ferrell." },
  { keys: ["connery"], who: ["Darrell Hammond"], line: "That Connery is Darrell Hammond." },
  { keys: ["turd ferguson", "burt reynolds"], who: ["Norm Macdonald"], line: "Turd Ferguson is Norm Macdonald." },
  { keys: ["pumpkins", "david s. pumpkins", "david s pumpkins", "david pumpkins"], who: ["Mikey Day", "Bobby Moynihan"], line: "David S. Pumpkins is Tom Hanks, who was never in the cast. The two skeletons were." },
  { keys: ["pat"], who: ["Julia Sweeney"], line: "Pat is Julia Sweeney." },
  { keys: ["chad"], who: ["Pete Davidson"], line: "Chad is Pete Davidson." },
];

// 3. PEOPLE WHO WERE NEVER IN THE CAST. They get a line and no face.
export const NOT_CAST = [
  { keys: ["lorne", "lorne michaels"], line: "Lorne is under the bleachers. He was never in the cast." },
  { keys: ["don pardo", "pardo"], line: "Don Pardo read the names. He never needed to be one of them." },
  { keys: ["steve martin"], line: "Steve Martin was never in the cast. It only feels like it." },
  { keys: ["alec baldwin", "baldwin"], line: "Alec Baldwin was never in the cast. He just kept coming back." },
  { keys: ["tom hanks", "hanks"], line: "Tom Hanks was never in the cast. He does have the jacket." },
  { keys: ["timberlake", "justin timberlake"], line: "Justin Timberlake was never in the cast. He has the jacket too." },
  { keys: ["walken", "christopher walken"], line: "Christopher Walken was never in the cast. He hosts, and then he leaves." },
  { keys: ["mulaney", "john mulaney"], line: "John Mulaney wrote here. He was never in the cast." },
  { keys: ["conan", "conan o'brien", "conan obrien"], line: "Conan O'Brien wrote here. He was never in the cast." },
  { keys: ["odenkirk", "bob odenkirk"], line: "Bob Odenkirk wrote here. He was never in the cast." },
  { keys: ["larry david"], line: "Larry David wrote here for one season. He was never in the cast." },
];

const tidy = (text) => text.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ").trim();

const CAST_NAMES = ALL_CAST.map(tidy);

// Returns { who, line } for a character, { who: [], line } for a non-cast name, or null.
// An exact match wins over a partial one, so "garth" finds Garth before Garth and Kat.
// A partial match needs most of the name typed, and stands down whenever the search
// could still be a real cast member.
export function findEgg(query) {
  const q = tidy(query || "");
  if (q.length < 3) return null;
  const exact = (keys) => keys.includes(q);
  const couldBeCast = CAST_NAMES.some((name) => name.includes(q));
  const partial = (keys) => !couldBeCast && keys.some((key) => (
    (q.length >= Math.max(5, Math.ceil(key.length * 0.6)) && key.startsWith(q)) || (key.length >= 5 && q.includes(key))
  ));
  const character = CHARACTERS.find((entry) => exact(entry.keys)) || CHARACTERS.find((entry) => partial(entry.keys));
  if (character) {
    // Most characters need no more than the plain fact: that is so-and-so.
    const line = character.line || `That is ${character.who.join(" and ")}.`;
    return { who: character.who, line };
  }
  const outsider = NOT_CAST.find((entry) => exact(entry.keys)) || NOT_CAST.find((entry) => partial(entry.keys));
  if (outsider) return { who: [], line: outsider.line };
  return null;
}

// 4. THE FIVE-TIMERS CLUB. Hosts get a jacket on their fifth show. A fan who
// runs the quiz five times gets a sentence.
export const FIVE_TIMERS = "That is five times through. Welcome to the Five-Timers Club. The jacket is in the mail.";

// 5. ON THE NIGHT. True from 11:30 Saturday to 1:00 Sunday, New York time.
export function isShowtime(now = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(now);
    const get = (type) => parts.find((p) => p.type === type)?.value;
    const day = get("weekday");
    const minutes = (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10);
    return (day === "Sat" && minutes >= 23 * 60 + 30) || (day === "Sun" && minutes < 60);
  } catch (e) {
    return false;
  }
}
