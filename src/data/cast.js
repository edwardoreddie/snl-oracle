import { LAST_SEASON } from "./seasons.js";

/* ============================================================
   CAST TENURE: [firstSeason, lastSeason] inclusive, or a list of
   those pairs for the handful of people who left and came back.
   Every credited cast and featured player from S1 (1975) on.
   Always read this through seasonsFor(); never destructure an
   entry directly.

   Two names stay by choice, not by record: John Higgins and Martin
   Herlihy were writers, but Please Don't Destroy was on camera every
   week for four seasons. Ben Marshall starts at S47 for the same
   reason, though he only became official cast in S51.

   New season checklist: bump the end season for everyone who came
   back, leave it alone for everyone who left, add the new players.
   ============================================================ */
export const CAST_TENURE = {
  "A. Whitney Brown": [11, 16],
  "Abby Elliott": [34, 37],
  "Adam Sandler": [16, 20],
  "Aidy Bryant": [38, 47],
  "Al Franken": [[5, 5], [11, 11], [13, 20]],
  "Alan Zweibel": [5, 5],
  "Alex Moffat": [42, 47],
  "Amy Poehler": [27, 34],
  "Ana Gasteyer": [22, 27],
  "Andrew Dismukes": [46, 52],
  "Andy Samberg": [31, 37],
  "Ann Risley": [6, 6],
  "Anthony Michael Hall": [11, 11],
  "Aristotle Athari": [47, 47],
  "Ashley Padilla": [50, 52],
  "Beck Bennett": [39, 46],
  "Ben Marshall": [47, 52],
  "Ben Stiller": [14, 14],
  "Beth Cahill": [17, 17],
  "Bill Hader": [31, 38],
  "Bill Murray": [2, 5],
  "Billy Crystal": [10, 10],
  "Bobby Moynihan": [34, 42],
  "Bowen Yang": [45, 51],
  "Brad Hall": [8, 9],
  "Brian Doyle-Murray": [[5, 5], [7, 7]],
  "Brooks Wheelan": [39, 39],
  "Casey Wilson": [33, 34],
  "Cecily Strong": [38, 48],
  "Charles Rocket": [6, 6],
  "Cheri Oteri": [21, 25],
  "Chevy Chase": [1, 2],
  "Chloe Fineman": [45, 51],
  "Chloe Troast": [49, 49],
  "Chris Elliott": [20, 20],
  "Chris Farley": [16, 20],
  "Chris Kattan": [21, 28],
  "Chris Parnell": [24, 31],
  "Chris Redd": [43, 47],
  "Chris Rock": [16, 18],
  "Christine Ebersole": [7, 7],
  "Christopher Guest": [10, 10],
  "Colin Jost": [39, 52],
  "Colin Quinn": [21, 25],
  "Damon Wayans": [11, 11],
  "Dan Aykroyd": [1, 4],
  "Dan Vitale": [11, 11],
  "Dana Carvey": [12, 18],
  "Danitra Vance": [11, 11],
  "Darrell Hammond": [21, 34],
  "David Koechner": [21, 21],
  "David Spade": [16, 21],
  "Dean Edwards": [27, 28],
  "Dennis Miller": [11, 16],
  "Denny Dillon": [6, 6],
  "Devon Walker": [48, 50],
  "Don Novello": [[5, 5], [11, 11]],
  "Eddie Murphy": [6, 9],
  "Ego Nwodim": [44, 50],
  "Ellen Cleghorne": [17, 20],
  "Emil Wakim": [50, 50],
  "Emily Prager": [6, 6],
  "Finesse Mitchell": [29, 31],
  "Fred Armisen": [28, 38],
  "Fred Wolf": [21, 22],
  "Gail Matthius": [6, 6],
  "Garrett Morris": [1, 5],
  "Gary Kroeger": [8, 10],
  "George Coe": [1, 1],
  "Gilbert Gottfried": [6, 6],
  "Gilda Radner": [1, 5],
  "Grace Reiter": [52, 52],
  "Harry Shearer": [[5, 5], [10, 10]],
  "Heidi Gardner": [43, 50],
  "Horatio Sanz": [24, 31],
  "James Austin Johnson": [47, 52],
  "Jan Hooks": [12, 16],
  "Jane Curtin": [1, 5],
  "Jane Wickline": [50, 52],
  "Janeane Garofalo": [20, 20],
  "Jason Sudeikis": [30, 38],
  "Jay Mohr": [19, 20],
  "Jay Pharoah": [36, 41],
  "Jeff Richards": [27, 29],
  "Jenny Slate": [35, 35],
  "Jeremy Culhane": [51, 52],
  "Jerry Minor": [26, 26],
  "Jim Belushi": [9, 10],
  "Jim Breuer": [21, 23],
  "Jim Downey": [5, 5],
  "Jimmy Fallon": [24, 29],
  "Joan Cusack": [11, 11],
  "Joe Piscopo": [6, 9],
  "John Belushi": [1, 4],
  "John Higgins": [47, 50],
  "John Milhiser": [39, 39],
  "Jon Lovitz": [11, 15],
  "Jon Rudnitsky": [41, 41],
  "Julia Louis-Dreyfus": [8, 10],
  "Julia Sweeney": [16, 19],
  "Kam Patterson": [51, 52],
  "Kate McKinnon": [37, 47],
  "Kenan Thompson": [29, 52],
  "Kevin Nealon": [12, 20],
  "Kristen Wiig": [31, 37],
  "Kyle Mooney": [39, 47],
  "Laraine Newman": [1, 5],
  "Laura Kightlinger": [20, 20],
  "Lauren Holt": [46, 46],
  "Laurie Metcalf": [6, 6],
  "Leslie Jones": [40, 44],
  "Luke Null": [43, 43],
  "Marcello Hernández": [48, 52],
  "Mark McKinney": [20, 22],
  "Martin Herlihy": [47, 50],
  "Martin Short": [10, 10],
  "Mary Gross": [7, 10],
  "Matthew Laurance": [6, 6],
  "Maya Rudolph": [25, 33],
  "Melanie Hutsell": [17, 19],
  "Melissa Villaseñor": [42, 47],
  "Michael Che": [40, 52],
  "Michael Longfellow": [48, 50],
  "Michael McKean": [19, 20],
  "Michael O'Donoghue": [1, 1],
  "Michaela Watkins": [34, 34],
  "Mike Myers": [14, 20],
  "Mike O'Brien": [39, 39],
  "Mikey Day": [42, 52],
  "Molly Kearney": [48, 49],
  "Molly Shannon": [20, 26],
  "Morwenna Banks": [20, 20],
  "Nancy Walls": [21, 21],
  "Nasim Pedrad": [35, 39],
  "Nora Dunn": [11, 15],
  "Norm Macdonald": [19, 23],
  "Noël Wells": [39, 39],
  "Pamela Stephenson": [10, 10],
  "Patrick Weathers": [6, 6],
  "Paul Brittain": [36, 37],
  "Paul Shaffer": [5, 5],
  "Pete Davidson": [40, 47],
  "Peter Aykroyd": [5, 5],
  "Phil Hartman": [12, 19],
  "Punkie Johnson": [46, 49],
  "Rachel Dratch": [25, 31],
  "Randy Quaid": [11, 11],
  "Rich Hall": [10, 10],
  "Rob Riggle": [30, 30],
  "Rob Schneider": [16, 19],
  "Robert Downey Jr.": [11, 11],
  "Robert Smigel": [17, 18],
  "Robin Duke": [6, 9],
  "Saidah Belo-Osagie": [52, 52],
  "Sarah Sherman": [47, 52],
  "Sarah Silverman": [19, 19],
  "Sasheer Zamata": [39, 42],
  "Seth Meyers": [27, 39],
  "Siobhan Fallon": [17, 17],
  "Taran Killam": [36, 41],
  "Terry Sweeney": [11, 11],
  "Tim Kazurinsky": [6, 9],
  "Tim Meadows": [16, 25],
  "Tim Robinson": [38, 38],
  "Tina Fey": [26, 31],
  "Tom Davis": [5, 5],
  "Tom Schiller": [5, 5],
  "Tommy Brennan": [51, 52],
  "Tony Rosato": [6, 7],
  "Tracy Morgan": [22, 28],
  "Vanessa Bayer": [36, 42],
  "Veronika Slowikowska": [51, 52],
  "Victoria Jackson": [12, 17],
  "Will Ferrell": [21, 27],
  "Will Forte": [28, 35],
  "Yvonne Hudson": [6, 6],
};

// Alphabetized by last name (locale-aware, so Hernández and Villaseñor sort right).
export const ALL_CAST = Object.keys(CAST_TENURE).sort((a, b) => {
  const lastA = a.split(" ").pop();
  const lastB = b.split(" ").pop();
  return lastA.localeCompare(lastB, "en", { sensitivity: "base" });
});

export const seasonsFor = (name) => {
  const t = CAST_TENURE[name];
  if (!t) return [];
  // Two shapes: [first, last], or [[first, last], [first, last], ...] for
  // people with more than one stint (Franken, Shearer, Novello, Doyle-Murray).
  const spans = Array.isArray(t[0]) ? t : [t];
  const out = [];
  spans.forEach(([a, b]) => {
    for (let s = a; s <= b; s++) out.push(s);
  });
  return out.sort((x, y) => x - y);
};

export const castForSeason = (season) => ALL_CAST.filter((name) => seasonsFor(name).includes(season));

// Era filter chips for the cast round. Fans think in decades.
export const CAST_ERAS = [
  { id: "70s", label: "70s", first: 1, last: 5 },
  { id: "80s", label: "80s", first: 6, last: 15 },
  { id: "90s", label: "90s", first: 16, last: 25 },
  { id: "00s", label: "00s", first: 26, last: 35 },
  { id: "10s", label: "10s", first: 36, last: 45 },
  { id: "20s", label: "20s", first: 46, last: LAST_SEASON },
];

export function castInEra(name, eraId) {
  const era = CAST_ERAS.find((e) => e.id === eraId);
  if (!era) return true;
  return seasonsFor(name).some((s) => s >= era.first && s <= era.last);
}

/* ============================================================
   KINDRED: who does the same job in a different decade.

   This is what lets the Oracle send a Farley fan to Bobby Moynihan
   instead of to another Farley season. Each list is one kind of
   performer, most recognizable first. A name appears in one list
   only. It is opinion, on purpose, and it is the most arguable
   table on the site. Edit freely.
   ============================================================ */
export const KINDRED = [
  { id: "weird", members: ["Will Forte", "Fred Armisen", "Kyle Mooney", "Sarah Sherman", "Tim Robinson", "Michael O'Donoghue", "Chris Elliott", "Jane Wickline"] },
  { id: "glue", members: ["Phil Hartman", "Dan Aykroyd", "Jason Sudeikis", "Chris Parnell", "Tim Meadows", "Kevin Nealon", "Beck Bennett", "Taran Killam", "Mikey Day", "Kenan Thompson", "Alex Moffat", "Andrew Dismukes"] },
  { id: "voices", members: ["Dana Carvey", "Bill Hader", "Kate McKinnon", "Darrell Hammond", "Joe Piscopo", "Jay Pharoah", "James Austin Johnson", "Chloe Fineman", "Melissa Villaseñor", "Abby Elliott"] },
  { id: "cannon", members: ["Chris Farley", "John Belushi", "Will Ferrell", "Bobby Moynihan", "Marcello Hernández", "Horatio Sanz", "Leslie Jones"] },
  { id: "characters", members: ["Kristen Wiig", "Gilda Radner", "Amy Poehler", "Maya Rudolph", "Molly Shannon", "Cecily Strong", "Jan Hooks", "Cheri Oteri", "Aidy Bryant", "Bowen Yang", "Rachel Dratch", "Ana Gasteyer", "Vanessa Bayer", "Heidi Gardner", "Ego Nwodim", "Nora Dunn", "Nasim Pedrad", "Ashley Padilla"] },
  { id: "franchise", members: ["Eddie Murphy", "Mike Myers", "Martin Short", "Billy Crystal", "Jon Lovitz", "Chris Kattan"] },
  { id: "smirk", members: ["Norm Macdonald", "Chevy Chase", "Bill Murray", "Dennis Miller", "David Spade", "Chris Rock", "Colin Quinn", "Michael Che", "Pete Davidson", "Colin Jost", "Michael Longfellow", "Kam Patterson"] },
  { id: "desk", members: ["Tina Fey", "Seth Meyers", "Jane Curtin"] },
  { id: "songs", members: ["Adam Sandler", "Andy Samberg", "Jimmy Fallon", "Chris Redd", "Ben Marshall", "Martin Herlihy", "John Higgins"] },
];

// Top billing. One list, most famous first, used to order a season's cast line
// and face row so the names everyone knows come first. It is a judgment call,
// like KINDRED, and it only ever compares people who shared a cast. Kenan sits
// lower than his tenure deserves so his rookie years do not outrank Fey and
// Fallon; by the 2010s he still leads every cast he is in.
export const MARQUEE = [
  "Eddie Murphy", "John Belushi", "Gilda Radner", "Bill Murray", "Dan Aykroyd", "Chevy Chase",
  "Will Ferrell", "Chris Farley", "Adam Sandler", "Mike Myers", "Dana Carvey", "Phil Hartman",
  "Tina Fey", "Kristen Wiig", "Amy Poehler", "Kate McKinnon", "Bill Hader", "Andy Samberg",
  "Jimmy Fallon", "Chris Rock", "Norm Macdonald", "Maya Rudolph", "Molly Shannon", "David Spade",
  "Jane Curtin", "Martin Short", "Billy Crystal", "Seth Meyers", "Jason Sudeikis", "Fred Armisen",
  "Will Forte", "Kenan Thompson", "Pete Davidson", "Cecily Strong", "Colin Jost", "Michael Che",
  "Bowen Yang", "Aidy Bryant", "Tracy Morgan", "Jon Lovitz", "Dennis Miller", "Joe Piscopo",
  "Darrell Hammond", "Cheri Oteri", "Rachel Dratch", "Ana Gasteyer", "Chris Kattan", "Tim Meadows",
  "Kevin Nealon", "Jan Hooks", "Julia Louis-Dreyfus", "Robert Downey Jr.", "Marcello Hernández",
  "Sarah Sherman", "Leslie Jones", "Bobby Moynihan", "Ego Nwodim", "Heidi Gardner", "Chloe Fineman",
  "James Austin Johnson", "Mikey Day", "Vanessa Bayer", "Taran Killam", "Kyle Mooney", "Beck Bennett",
  "Jay Pharoah", "Horatio Sanz", "Chris Parnell", "Colin Quinn", "Rob Schneider", "Garrett Morris",
  "Laraine Newman", "Nora Dunn", "Victoria Jackson", "Al Franken", "Christopher Guest", "Harry Shearer",
  "Jim Belushi", "Ben Stiller", "Sarah Silverman", "Joan Cusack", "Damon Wayans", "Gilbert Gottfried",
  "Charles Rocket", "Tim Kazurinsky", "Mary Gross", "Nasim Pedrad", "Abby Elliott", "Ashley Padilla",
  "Andrew Dismukes", "Melissa Villaseñor", "Alex Moffat", "Chris Redd", "Michael Longfellow",
  "Julia Sweeney", "Ellen Cleghorne", "Janeane Garofalo", "Michael McKean", "Chris Elliott",
  "Jim Breuer", "Don Novello", "A. Whitney Brown", "Anthony Michael Hall", "Randy Quaid",
  "Punkie Johnson", "Jane Wickline", "Devon Walker", "Sasheer Zamata", "Mark McKinney", "Jay Mohr",
  "Finesse Mitchell", "Casey Wilson", "Jenny Slate", "Rob Riggle", "Tim Robinson", "Laurie Metcalf",
  "Paul Shaffer", "Ben Marshall", "Martin Herlihy", "John Higgins", "Denny Dillon", "Brad Hall",
  "Gary Kroeger", "Robin Duke",
];

export function kindredOf(name) {
  return KINDRED.find((g) => g.members.includes(name)) || null;
}
