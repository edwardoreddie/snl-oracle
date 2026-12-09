/* ============================================================
   QUESTIONS: everything the Oracle asks.

   Every option carries:
     label   what the fan taps
     sub     the references under it. Fragments are the house style here.
     weight  { season: 0 to 4 } how much this answer points at each season
     who     optional. Cast members this answer is really about. The Oracle
             uses it to name the person you left out. Names must match
             CAST_TENURE exactly.

   Site copy rules: no em dashes. The Oracle is "it". The fan is "you".
   No "we" or "us". Every reference has to come from the seasons its
   weights point at. Hardcore fans check.
   ============================================================ */

/* ------------------------------------------------------------
   ROUND 1. THE MONDAY QUOTE.

   This one does not score seasons. It dates the fan. `from` and `to`
   are the years the quote was the thing people said out loud, and the
   Oracle assumes the fan was 11 to 17 somewhere in that window. That
   gives it a second opinion on the fan's age, so it can test Lorne's
   high school theory instead of assuming it.
   ------------------------------------------------------------ */
export const MONDAY_ROUND = {
  id: "monday",
  type: "single",
  noScore: true,
  title: "MONDAY MORNING",
  prompt: "Monday morning at school. What was everybody quoting?",
  sub: "Go with the first one you actually heard in a hallway.",
  options: [
    { label: "“We are two wild and crazy guys!”", sub: "Also: Cheeseburger, cheeseburger. Land Shark.", from: 1975, to: 1980, oldest: true },
    { label: "“I'm Gumby, dammit!”", sub: "Also: Buckwheat. Mister Robinson. Anything Eddie did.", from: 1981, to: 1985 },
    { label: "“Well, isn't that special?”", sub: "Also: Hans and Franz. Acting! Yeah, that's the ticket.", from: 1986, to: 1989 },
    { label: "“Schwing!”", sub: "Also: We're not worthy. Party on. Not!", from: 1989, to: 1993 },
    { label: "“In a van down by the river!”", sub: "Also: Opera Man. Da Bears. Talk amongst yourselves.", from: 1992, to: 1996 },
    { label: "“Superstar!”", sub: "Also: the Roxbury head bob. The perfect cheer.", from: 1996, to: 1999 },
    { label: "“More cowbell.”", sub: "Also: Suck it, Trebek. Strategery.", from: 2000, to: 2004 },
    { label: "“I'm on a boat!”", sub: "Also: Lazy Sunday. Dick in a Box. Debbie Downer's trombone.", from: 2004, to: 2009 },
    { label: "“This place has everything.”", sub: "Also: Really!?! What up with that. The Californians voice.", from: 2009, to: 2013 },
    { label: "“Any questions?”", sub: "David S. Pumpkins. Also: Black Jeopardy. Close Encounter.", from: 2014, to: 2019 },
    { label: "“Domingo.”", sub: "Also: Lisa from Temecula. Please Don't Destroy. The Iceberg.", from: 2020, to: 2026 },
    { label: "Nobody at my school quoted it.", sub: "I found the show on my own.", none: true },
  ],
};

/* ------------------------------------------------------------
   ROUND 2. THE LANES. Pick three of eleven.
   Rounds 3 to 5 ask each chosen lane's sub-question, in the order picked.

   Lane weight: how strong each season is in that lane.
   Sub-question weight: within the lane, which seasons match the flavor.
   The ids "impressions" and "topical" are kept so old share links
   (?a=impressions, ?a=topical) still resolve.
   ------------------------------------------------------------ */
export const ASPECTS = {
  "cold-open": {
    label: "Cold opens",
    sub: "The first sketch of the night, and the line at the end of it.",
    weight: { 14: 1, 15: 2, 21: 1, 22: 1, 24: 1, 25: 1, 26: 2, 27: 3, 34: 4, 41: 2, 42: 4, 43: 3, 44: 2, 45: 2, 46: 3, 47: 2, 48: 2, 49: 2, 50: 2, 51: 1, 52: 1 },
    subQuestion: {
      id: "cold-open-style",
      title: "COLD OPENS",
      prompt: "What lights you up about a cold open?",
      options: [
        { label: "Live from New York, and nothing more", sub: "Before the cold open meant politics. A sketch that ends in the line.", weight: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2, 11: 2 } },
        { label: "Pure presidential impression", sub: "Hartman-Reagan. Carvey-Bush. Ferrell-Bush. JAJ-Trump.", who: ["Phil Hartman", "Dana Carvey", "Will Ferrell", "Darrell Hammond", "James Austin Johnson"], weight: { 12: 1, 13: 1, 14: 2, 15: 3, 16: 2, 17: 2, 18: 3, 19: 3, 20: 2, 21: 2, 22: 2, 23: 2, 24: 2, 25: 2, 26: 3, 27: 3, 40: 2, 41: 2, 42: 3, 47: 2, 48: 2, 49: 3, 50: 2, 51: 2, 52: 2 } },
        { label: "The quieter presidential years", sub: "Forte's Bush. Armisen's Obama. Sudeikis's Biden.", who: ["Will Forte", "Fred Armisen", "Jason Sudeikis"], weight: { 28: 2, 29: 2, 30: 2, 31: 2, 32: 2, 33: 2, 35: 2, 38: 2, 39: 2 } },
        { label: "Dramatic event response", sub: "Mayor Giuliani after 9/11. McKinnon's Hallelujah. Maya as Kamala.", who: ["Kate McKinnon"], weight: { 27: 4, 42: 4, 46: 3 } },
        { label: "Political satire takedown", sub: "The Palin sketches. Baldwin as Trump. Debate night.", who: ["Kate McKinnon", "Amy Poehler", "Beck Bennett"], weight: { 34: 4, 41: 3, 42: 4, 43: 3, 44: 2, 45: 2, 46: 3 } },
        { label: "Absurd or off-political premise", sub: "When SNL opens with something weird instead.", weight: { 36: 2, 37: 2, 43: 1, 44: 1, 47: 2, 48: 2, 49: 1, 50: 1, 51: 2, 52: 2 } },
      ],
    },
  },
  "update": {
    label: "Weekend Update",
    sub: "The desk, the jokes, the correspondents.",
    weight: { 1: 3, 2: 2, 3: 1, 4: 1, 5: 2, 11: 2, 12: 2, 13: 2, 14: 2, 15: 2, 20: 1, 21: 3, 22: 3, 23: 3, 24: 2, 25: 2, 26: 3, 27: 3, 28: 2, 29: 3, 30: 3, 31: 3, 32: 4, 33: 4, 34: 2, 35: 2, 36: 2, 37: 3, 38: 1, 39: 2, 40: 1, 41: 1, 42: 1, 43: 1, 44: 1, 45: 1, 46: 2, 47: 1, 48: 1, 49: 1, 50: 1, 51: 1, 52: 1 },
    subQuestion: {
      id: "update-style",
      title: "UPDATE",
      prompt: "What do you want from the desk?",
      options: [
        { label: "The original desk", sub: "Chevy's \"and you're not.\" Curtin and Aykroyd on Point/Counterpoint.", who: ["Chevy Chase", "Jane Curtin", "Dan Aykroyd", "Bill Murray"], weight: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 2 } },
        { label: "When it wasn't called Update", sub: "Charles Rocket. SNL Newsbreak. Saturday Night News.", who: ["Charles Rocket", "Brad Hall"], weight: { 6: 3, 7: 3, 8: 3, 9: 3, 10: 3 } },
        { label: "Sharp commentary with attitude", sub: "Dennis Miller, smug. A. Whitney Brown's editorials.", who: ["Dennis Miller", "A. Whitney Brown"], weight: { 11: 2, 12: 2, 13: 2, 14: 2, 15: 2, 16: 1 } },
        { label: "Anchor as straight man", sub: "Nealon playing it dead straight. Quinn taking the desk.", who: ["Kevin Nealon", "Colin Quinn"], weight: { 17: 3, 18: 3, 19: 2, 23: 2, 24: 3, 25: 3 } },
        { label: "Deadpan one-liners", sub: "Norm Macdonald. Note to self. Headlines as standup.", who: ["Norm Macdonald"], weight: { 19: 2, 20: 2, 21: 3, 22: 3, 23: 3 } },
        { label: "Warm comedic chemistry", sub: "Tina & Jimmy. Tina & Amy. The grinning best-friend energy.", who: ["Tina Fey", "Jimmy Fallon", "Amy Poehler"], weight: { 26: 3, 27: 3, 28: 3, 29: 3, 30: 3, 31: 3 } },
        { label: "Cool detached observer", sub: "Seth solo. Jost & Che bantering through the apocalypse.", who: ["Seth Meyers", "Colin Jost", "Michael Che"], weight: { 32: 2, 33: 2, 34: 3, 35: 3, 36: 3, 37: 3, 38: 2, 39: 2, 40: 2, 41: 2, 42: 2, 43: 2, 44: 2, 45: 2, 46: 2, 47: 2, 48: 2, 49: 2, 50: 2, 51: 2, 52: 2 } },
        { label: "Weird character correspondents", sub: "Stefon. Drunk Uncle. Forte at the desk. Bowen as the Iceberg.", who: ["Bill Hader", "Bobby Moynihan", "Will Forte", "Bowen Yang", "Sarah Sherman"], weight: { 28: 1, 29: 1, 30: 1, 31: 1, 32: 1, 33: 2, 34: 2, 35: 3, 36: 3, 37: 4, 38: 3, 39: 3, 46: 3, 47: 2, 48: 2, 49: 2, 50: 1, 51: 1, 52: 1 } },
      ],
    },
  },
  "recurring": {
    label: "Recurring characters",
    sub: "Catchphrases, taglines, the bit you've quoted for 20 years.",
    weight: { 5: 1, 6: 1, 7: 3, 8: 3, 9: 2, 10: 3, 12: 3, 13: 3, 14: 3, 15: 2, 17: 2, 18: 3, 22: 3, 23: 3, 24: 3, 25: 2, 29: 2, 32: 2, 36: 2, 37: 3, 38: 2, 39: 2, 42: 2, 43: 2, 47: 1, 50: 1 },
    subQuestion: {
      id: "recurring-type",
      title: "RECURRING",
      prompt: "Which recurring type owns you?",
      options: [
        { label: "The originals", sub: "Coneheads. Killer Bees. Roseanne Roseannadanna.", who: ["Dan Aykroyd", "Gilda Radner", "John Belushi", "Jane Curtin", "Laraine Newman", "Bill Murray"], weight: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 2 } },
        { label: "Big personalities with catchphrases", sub: "Mister Robinson. Church Lady. Mary Katherine Gallagher. Stefon.", who: ["Eddie Murphy", "Dana Carvey", "Molly Shannon", "Bill Hader"], weight: { 7: 3, 8: 3, 9: 3, 10: 2, 11: 2, 12: 3, 13: 3, 14: 2, 17: 1, 22: 3, 23: 3, 24: 3, 25: 2, 36: 2, 37: 3 } },
        { label: "Lovable losers", sub: "Matt Foley. Hans & Franz. Roxbury Guys. Drunk Uncle.", who: ["Chris Farley", "Dana Carvey", "Kevin Nealon", "Will Ferrell", "Chris Kattan", "Bobby Moynihan"], weight: { 14: 2, 15: 2, 17: 3, 18: 4, 19: 3, 20: 2, 22: 3, 23: 3, 38: 2, 39: 2 } },
        { label: "Mid-2000s regulars", sub: "Debbie Downer. Bronx Beat. Two A-Holes.", who: ["Rachel Dratch", "Amy Poehler", "Maya Rudolph", "Kristen Wiig", "Jason Sudeikis"], weight: { 26: 2, 27: 2, 28: 2, 29: 3, 30: 3, 31: 3, 32: 3, 33: 3, 34: 3 } },
        { label: "Wiig-era weirdos", sub: "Target Lady. Gilly. Penelope. Sue.", who: ["Kristen Wiig"], weight: { 31: 2, 32: 2, 33: 2, 34: 2, 35: 3, 36: 3, 37: 3 } },
        { label: "Suburban absurdity", sub: "Wayne's World. Spartan Cheerleaders. The Californians.", who: ["Mike Myers", "Dana Carvey", "Will Ferrell", "Cheri Oteri", "Fred Armisen", "Kristen Wiig", "Bill Hader"], weight: { 14: 3, 15: 3, 16: 3, 17: 3, 21: 2, 22: 3, 23: 2, 37: 3, 38: 2 } },
        { label: "Surreal weirdos", sub: "Mango. Dooneese. David S. Pumpkins.", who: ["Chris Kattan", "Kristen Wiig", "Bobby Moynihan", "Mikey Day"], weight: { 23: 3, 24: 2, 25: 2, 26: 1, 34: 2, 35: 2, 36: 3, 37: 3, 42: 3, 43: 2, 44: 2, 45: 1 } },
        { label: "The McKinnon and Kenan years", sub: "Black Jeopardy. Whiskers R We. Kenan's Steve Harvey.", who: ["Kate McKinnon", "Kenan Thompson"], weight: { 38: 2, 39: 2, 40: 3, 41: 3, 42: 3, 43: 2, 44: 2, 45: 2 } },
        { label: "Modern character work", sub: "Bowen's many. Sarah Sherman bits. Marcello's Domingo.", who: ["Bowen Yang", "Sarah Sherman", "Marcello Hernández", "Ego Nwodim"], weight: { 45: 2, 46: 3, 47: 3, 48: 3, 49: 3, 50: 3, 51: 2, 52: 1 } },
      ],
    },
  },
  "host": {
    label: "Host-driven sketches",
    sub: "The right host carries the whole episode.",
    weight: { 10: 3, 22: 2, 23: 2, 24: 2, 25: 3, 26: 2, 27: 2, 31: 2, 32: 3, 35: 2, 37: 2, 38: 1, 41: 2, 42: 3, 43: 3, 44: 3, 45: 2, 49: 2, 50: 2, 51: 2, 52: 2 },
    subQuestion: {
      id: "host-type",
      title: "HOSTS",
      prompt: "Which host episode would you queue first?",
      options: [
        { label: "Steve Martin owning the building", sub: "The wild and crazy years. Buck Henry closing every season.", weight: { 1: 2, 2: 3, 3: 3, 4: 3, 5: 3 } },
        { label: "Musician hosts of the early years", sub: "Paul Simon. Ray Charles. Stevie Wonder.", weight: { 1: 2, 2: 2, 3: 3, 6: 2, 7: 2, 8: 3, 9: 3, 10: 2 } },
        { label: "An 80s or 90s repeat offender", sub: "Tom Hanks. John Goodman. Alec Baldwin.", weight: { 11: 2, 12: 2, 13: 2, 14: 2, 15: 3, 16: 3, 17: 3, 18: 3, 19: 3, 20: 2, 21: 2 } },
        { label: "Dramatic actor cutting loose", sub: "Walken. De Niro. Jon Hamm. Adam Driver.", weight: { 22: 2, 23: 2, 24: 2, 25: 3, 26: 2, 27: 2, 28: 2, 30: 2, 33: 1, 34: 2, 35: 2, 36: 2, 41: 2, 44: 2, 45: 2, 49: 2 } },
        { label: "The one-night-only booking", sub: "Betty White on Mother's Day weekend. Larry David as Bernie. Elon Musk.", weight: { 35: 4, 41: 3, 43: 1, 46: 2 } },
        { label: "Comedian in their prime", sub: "Mulaney. Chappelle. Galifianakis. Bargatze.", weight: { 24: 1, 25: 1, 35: 1, 36: 1, 38: 1, 42: 3, 43: 3, 44: 3, 45: 2, 46: 3, 47: 2, 48: 2, 49: 3, 50: 3, 51: 1, 52: 3 } },
        { label: "Pop star going double duty", sub: "Timberlake. Bieber. Carpenter. Bad Bunny.", weight: { 29: 3, 30: 1, 32: 3, 34: 2, 36: 2, 38: 3, 39: 2, 41: 2, 45: 2, 46: 1, 47: 2, 49: 2, 50: 1, 51: 3 } },
        { label: "Returning legend / Five-Timer", sub: "Murray. Ferrell. Hanks. Steve Martin. Fey.", weight: { 25: 2, 30: 2, 31: 2, 37: 2, 40: 2, 44: 2, 45: 3, 47: 2, 48: 1, 49: 2, 50: 4, 51: 3, 52: 1 } },
        { label: "Athlete with surprising chops", sub: "Peyton. Brady. LeBron. Travis Kelce.", weight: { 30: 3, 32: 4, 33: 2, 37: 2, 43: 1, 45: 1, 48: 3, 52: 2 } },
      ],
    },
  },
  "pretape": {
    label: "Pre-tapes & digital shorts",
    sub: "The polished pieces that go viral on Sunday.",
    weight: { 2: 1, 3: 1, 9: 1, 10: 2, 22: 2, 23: 3, 24: 3, 25: 3, 26: 2, 27: 2, 28: 2, 29: 2, 30: 2, 31: 4, 32: 4, 33: 3, 34: 3, 35: 3, 36: 2, 37: 2, 38: 1, 39: 2, 40: 2, 42: 2, 43: 3, 44: 2, 45: 2, 46: 3, 47: 4, 48: 2, 49: 3, 50: 2, 51: 2, 52: 2 },
    subQuestion: {
      id: "pretape-type",
      title: "PRE-TAPES",
      prompt: "What pre-tape would you rewatch most?",
      options: [
        { label: "The original film shorts", sub: "Mr. Bill. Albert Brooks. Schiller's Reel.", weight: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 2, 7: 2, 8: 2, 9: 2, 10: 3 } },
        { label: "Deep Thoughts and the short films", sub: "Deep Thoughts by Jack Handey. Love Is a Dream. The filmed pieces between sketches.", who: ["Phil Hartman", "Jan Hooks"], weight: { 11: 1, 12: 2, 13: 2, 14: 3, 15: 2, 16: 2, 17: 3, 18: 3, 19: 2, 20: 2, 21: 2 } },
        { label: "TV Funhouse cartoons", sub: "The Ambiguously Gay Duo. The X-Presidents. Fun with Real Audio.", weight: { 22: 3, 23: 3, 24: 3, 25: 3, 26: 3, 27: 2, 28: 2, 29: 2, 30: 2, 31: 2, 32: 1, 33: 1 } },
        { label: "Lonely Island music videos", sub: "Lazy Sunday. Dick in a Box. I'm On a Boat. Jack Sparrow.", who: ["Andy Samberg"], weight: { 31: 4, 32: 4, 33: 3, 34: 3, 35: 3, 36: 2, 37: 2, 38: 1 } },
        { label: "The girl-group and holiday videos", sub: "(Do It On My) Twin Bed. Back Home Ballers. Welcome to Hell.", who: ["Kate McKinnon", "Aidy Bryant", "Cecily Strong", "Vanessa Bayer"], weight: { 39: 3, 40: 3, 41: 2, 42: 2, 43: 3, 44: 1 } },
        { label: "Mooney and Bennett's awkward little films", sub: "Inside SoCal. Kyle vs. Kanye.", who: ["Kyle Mooney", "Beck Bennett"], weight: { 39: 3, 40: 3, 41: 3, 42: 2, 43: 2, 44: 2, 45: 2, 46: 2, 47: 1 } },
        { label: "Strange little films", sub: "Sad Mouse. Wells for Boys. Papyrus. The Actress.", weight: { 38: 2, 42: 3, 43: 4, 44: 3, 45: 1 } },
        { label: "Pete's raps and Please Don't Destroy", sub: "Stu. Walking in Staten. Hard Seltzer. Three Sad Virgins.", who: ["Pete Davidson", "Chris Redd", "Ben Marshall", "Martin Herlihy", "John Higgins"], weight: { 44: 1, 45: 2, 46: 3, 47: 4, 48: 3, 49: 3, 50: 2 } },
        { label: "Whatever the new cast shot this week", sub: "Dream Academy. The fake ads. A cast that grew up online.", weight: { 50: 1, 51: 3, 52: 3 } },
      ],
    },
  },
  "music": {
    label: "Musical guests",
    sub: "The band is part of why you tuned in.",
    weight: { 1: 2, 2: 2, 3: 2, 4: 2, 5: 1, 11: 1, 18: 2, 19: 2, 20: 2, 25: 2, 29: 2, 32: 2, 33: 2, 34: 2, 37: 2, 41: 2, 45: 1, 49: 2, 50: 2, 51: 2, 52: 2 },
    subQuestion: {
      id: "music-era",
      title: "MUSIC",
      prompt: "When was SNL's music booking at its best?",
      options: [
        { label: "Original punk, new wave, disco", sub: "Talking Heads. Devo. Patti Smith. Costello stopping the show.", weight: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 2 } },
        { label: "80s pop and R&B bookings", sub: "Prince's first time. Stevie Wonder. Queen.", weight: { 6: 2, 7: 2, 8: 3, 9: 3, 10: 2, 11: 2, 12: 2, 13: 2, 14: 2, 15: 2, 16: 2 } },
        { label: "Nirvana, Pearl Jam, alt-rock 90s", sub: "Grunge debuting. Smashing Pumpkins. Beastie Boys.", weight: { 17: 2, 18: 3, 19: 3, 20: 3, 21: 2, 22: 2 } },
        { label: "Late-90s and early-2000s crossover", sub: "Fiona Apple. Beck. The White Stripes.", weight: { 23: 2, 24: 2, 25: 2, 28: 3, 29: 2, 30: 2 } },
        { label: "Pop power 2000s", sub: "Beyoncé. Timberlake. Adele. Gaga.", weight: { 26: 2, 27: 2, 32: 3, 33: 3, 34: 3, 35: 2, 36: 2, 37: 2 } },
        { label: "Hip-hop crossover", sub: "Kanye. Drake. Kendrick. Frank Ocean. Megan Thee Stallion.", weight: { 31: 2, 35: 2, 38: 3, 39: 2, 40: 2, 41: 2, 45: 2, 46: 2 } },
        { label: "The streaming-era bookings", sub: "Chance the Rapper. Cardi B. BTS.", weight: { 42: 2, 43: 2, 44: 3 } },
        { label: "Right now", sub: "Bad Bunny. Sabrina Carpenter. Olivia Rodrigo. Katseye.", weight: { 47: 2, 48: 2, 49: 3, 50: 3, 51: 3, 52: 3 } },
      ],
    },
  },
  "ten-to-one": {
    label: "Weird 10-to-1s",
    sub: "The almost-broken bit at 12:55.",
    weight: { 1: 1, 2: 1, 3: 1, 14: 1, 17: 1, 28: 2, 29: 2, 30: 2, 31: 1, 32: 1, 33: 2, 34: 1, 35: 3, 36: 1, 37: 1, 38: 2, 39: 3, 40: 2, 41: 2, 42: 1, 43: 2, 44: 2, 47: 4, 48: 3, 49: 3, 50: 2, 51: 2, 52: 2 },
    subQuestion: {
      id: "ten-to-one-flavor",
      title: "10-TO-1",
      prompt: "What kind of weird ends your perfect SNL?",
      options: [
        { label: "Dark, mean, and proud of it", sub: "Mr. Mike's Least-Loved Bedtime Stories. The original writers' room at its nastiest.", who: ["Michael O'Donoghue"], weight: { 1: 3, 2: 3, 3: 3, 4: 2, 5: 2, 7: 1, 11: 2 } },
        { label: "The star does whatever he wants", sub: "Murphy in the early 80s. Sandler and Farley by 12:50.", who: ["Eddie Murphy", "Adam Sandler", "Chris Farley"], weight: { 6: 2, 7: 3, 8: 3, 9: 3, 10: 2, 16: 2, 17: 2, 18: 3, 19: 3, 20: 3 } },
        { label: "High concept, played completely straight", sub: "Toonces the Driving Cat. Unfrozen Caveman Lawyer. Anything by Jack Handey.", who: ["Phil Hartman"], weight: { 12: 2, 13: 2, 14: 3, 15: 3, 16: 3, 17: 3, 18: 3, 19: 2, 20: 2, 21: 2, 22: 2 } },
        { label: "The dumbest idea, fully committed", sub: "Bill Brasky. Get off the shed. The Ferrell years after midnight.", who: ["Will Ferrell"], weight: { 21: 3, 22: 3, 23: 3, 24: 3, 25: 3, 26: 2, 27: 2 } },
        { label: "One man, alone, going too far", sub: "The Falconer. Tim Calhoun. Potato Chip.", who: ["Will Forte"], weight: { 28: 3, 29: 3, 30: 3, 31: 2, 32: 2, 33: 3, 34: 2, 35: 4 } },
        { label: "Quiet, odd, and a little foreign", sub: "Vinny Vedecci. The Manuel Ortiz Show. Les Jeunes de Paris.", who: ["Bill Hader", "Fred Armisen", "Taran Killam"], weight: { 31: 1, 32: 2, 33: 2, 34: 2, 35: 2, 36: 3, 37: 3, 38: 2 } },
        { label: "Awkward on purpose", sub: "Kyle Mooney's Bruce Chandling. Inside SoCal. The bit that dies and keeps going.", who: ["Kyle Mooney", "Beck Bennett"], weight: { 39: 3, 40: 3, 41: 3, 42: 3, 43: 3, 44: 3, 45: 3, 46: 3, 47: 2 } },
        { label: "A tiny musical nobody asked for", sub: "Diner Lobster. Bodega Bathroom. Subway Churro.", who: ["Kenan Thompson", "Kate McKinnon", "Pete Davidson"], weight: { 43: 4, 44: 3, 45: 2, 46: 2, 47: 2, 50: 2, 52: 2 } },
        { label: "Gross, loud, and a little frightening", sub: "Sarah Sherman, basically. The sketch you can't believe aired.", who: ["Sarah Sherman"], weight: { 47: 4, 48: 3, 49: 4, 50: 3, 51: 3, 52: 3 } },
      ],
    },
  },
  "impressions": {
    label: "Celebrity impressions",
    sub: "Trebek, Connery, Martha Stewart, and everyone McKinnon did.",
    weight: { 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 3, 8: 3, 9: 3, 10: 3, 11: 2, 12: 3, 13: 3, 14: 3, 15: 3, 16: 3, 17: 3, 18: 3, 19: 3, 20: 2, 21: 3, 22: 3, 23: 3, 24: 3, 25: 3, 26: 3, 27: 3, 28: 2, 29: 2, 30: 2, 31: 3, 32: 3, 33: 3, 34: 3, 35: 3, 36: 3, 37: 3, 38: 3, 39: 2, 40: 3, 41: 3, 42: 3, 43: 3, 44: 3, 45: 3, 46: 3, 47: 3, 48: 3, 49: 3, 50: 3, 51: 3, 52: 2 },
    subQuestion: {
      id: "celebrity-era",
      title: "IMPRESSIONS",
      prompt: "Whose impression of someone famous do you rewatch?",
      options: [
        { label: "The 70s and 80s bench", sub: "Belushi's Joe Cocker. Murphy's Stevie Wonder. Piscopo's Sinatra.", who: ["John Belushi", "Eddie Murphy", "Joe Piscopo", "Dan Aykroyd", "Gilda Radner"], weight: { 1: 2, 2: 3, 3: 3, 4: 3, 5: 2, 6: 2, 7: 3, 8: 3, 9: 3, 10: 3, 11: 2 } },
        { label: "Hartman, Carvey, and Lovitz doing everybody", sub: "Hartman's Sinatra. Carvey's Casey Kasem. Lovitz's Harvey Fierstein.", who: ["Phil Hartman", "Dana Carvey", "Jon Lovitz"], weight: { 12: 3, 13: 3, 14: 3, 15: 3, 16: 3, 17: 3, 18: 3, 19: 3, 20: 2 } },
        { label: "Ferrell's Trebek and the Jeopardy bench", sub: "Trebek. Hammond's Connery. Gasteyer's Martha Stewart.", who: ["Will Ferrell", "Darrell Hammond", "Ana Gasteyer", "Norm Macdonald"], weight: { 21: 3, 22: 3, 23: 3, 24: 3, 25: 3, 26: 3, 27: 3, 28: 2 } },
        { label: "Wiig, Armisen, and Hader on anyone", sub: "Wiig's Kathie Lee. Armisen's Prince. Hader's Clint Eastwood.", who: ["Kristen Wiig", "Fred Armisen", "Bill Hader"], weight: { 29: 2, 30: 2, 31: 3, 32: 3, 33: 3, 34: 3, 35: 3, 36: 3, 37: 3, 38: 3 } },
        { label: "McKinnon and Fineman doing everyone", sub: "McKinnon's Bieber and Ellen. Fineman's entire rolodex.", who: ["Kate McKinnon", "Chloe Fineman", "Melissa Villaseñor"], weight: { 39: 2, 40: 3, 41: 3, 42: 3, 43: 3, 44: 3, 45: 3, 46: 3, 47: 3, 48: 3, 49: 3, 50: 3, 51: 3, 52: 1 } },
      ],
    },
  },
  "topical": {
    label: "Politics",
    sub: "Elections, presidents, and the week's news performed back at you.",
    weight: { 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 1, 7: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 2, 13: 2, 14: 2, 15: 3, 16: 2, 17: 2, 18: 3, 19: 3, 20: 2, 21: 2, 22: 2, 23: 2, 24: 2, 25: 2, 26: 3, 27: 4, 28: 2, 29: 2, 30: 2, 31: 2, 32: 2, 33: 2, 34: 4, 35: 2, 36: 2, 37: 2, 38: 2, 39: 2, 40: 3, 41: 3, 42: 4, 43: 3, 44: 2, 45: 2, 46: 3, 47: 2, 48: 2, 49: 3, 50: 3, 51: 2, 52: 2 },
    subQuestion: {
      id: "topical-style",
      title: "POLITICS",
      prompt: "Which political SNL is your SNL?",
      options: [
        { label: "Ford falls down, Carter knows everything", sub: "Chevy's Ford. Aykroyd's Carter and Nixon.", who: ["Chevy Chase", "Dan Aykroyd"], weight: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 2 } },
        { label: "The Reagan years", sub: "Piscopo's Reagan. Then Hartman's Mastermind, sharp as a tack behind closed doors.", who: ["Joe Piscopo", "Phil Hartman", "Randy Quaid"], weight: { 6: 2, 7: 3, 8: 3, 9: 3, 10: 2, 11: 2, 12: 3, 13: 3, 14: 2 } },
        { label: "Carvey's Bush and Perot", sub: "Not gonna do it. Wouldn't be prudent.", who: ["Dana Carvey"], weight: { 14: 2, 15: 3, 16: 3, 17: 3, 18: 3 } },
        { label: "Any Clinton", sub: "Hartman at McDonald's. Hammond biting his lip.", who: ["Phil Hartman", "Darrell Hammond"], weight: { 18: 3, 19: 3, 20: 2, 21: 2, 22: 2, 23: 3, 24: 3, 25: 2, 26: 1 } },
        { label: "Strategery and the lockbox", sub: "Ferrell's Bush against Hammond's Gore.", who: ["Will Ferrell", "Darrell Hammond"], weight: { 25: 1, 26: 4, 27: 3 } },
        { label: "The quiet years", sub: "Forte's Bush. Armisen's Obama. Nobody was the story.", who: ["Will Forte", "Fred Armisen", "Jason Sudeikis"], weight: { 28: 2, 29: 2, 30: 3, 31: 2, 32: 2, 33: 2, 35: 2, 36: 2, 37: 2 } },
        { label: "The 2008 election", sub: "Fey's Palin. Poehler's Hillary. \"I can see Russia from my house.\"", who: ["Amy Poehler", "Jason Sudeikis", "Darrell Hammond"], weight: { 33: 3, 34: 4 } },
        { label: "The Obama years", sub: "Armisen, then Pharoah. Sudeikis as Biden. Killam as everybody else.", who: ["Fred Armisen", "Jay Pharoah", "Jason Sudeikis", "Taran Killam"], weight: { 35: 2, 36: 2, 37: 3, 38: 3, 39: 3, 40: 2, 41: 2 } },
        { label: "Baldwin's Trump, McKinnon's everyone", sub: "Hallelujah. Spicer at the podium. Kellyanne, Sessions, Giuliani.", who: ["Kate McKinnon", "Beck Bennett", "Cecily Strong", "Aidy Bryant", "Alex Moffat"], weight: { 40: 1, 41: 3, 42: 4, 43: 3, 44: 3, 45: 2, 46: 3 } },
        { label: "JAJ's Trump", sub: "The rambling one. The current run.", who: ["James Austin Johnson"], weight: { 47: 3, 48: 3, 49: 4, 50: 3, 51: 3, 52: 3 } },
      ],
    },
  },
  "loose": {
    label: "Loose, live-wire energy",
    sub: "Cast breaking. Sketches that almost fall apart.",
    weight: { 1: 4, 2: 4, 3: 3, 4: 3, 5: 3, 6: 3, 11: 2, 18: 1, 20: 2, 28: 2, 29: 2, 36: 1, 37: 1, 38: 2, 39: 1, 47: 2, 48: 3, 49: 1 },
    subQuestion: {
      id: "loose-flavor",
      title: "THE LOOSE STUFF",
      prompt: "What kind of looseness do you crave?",
      options: [
        { label: "Raw downtown theater", sub: "The first five years, when it felt like it could go off the rails.", who: ["John Belushi", "Gilda Radner", "Bill Murray"], weight: { 1: 4, 2: 4, 3: 3, 4: 3, 5: 3 } },
        { label: "One person carrying a shaky show", sub: "The Murphy years. He was basically the cast.", who: ["Eddie Murphy"], weight: { 6: 2, 7: 3, 8: 3, 9: 3, 10: 1 } },
        { label: "A sketch bombing on live TV", sub: "The wilderness years. The risk you only get live.", weight: { 5: 1, 6: 3, 11: 3, 20: 3 } },
        { label: "A new cast finding its feet", sub: "Reset years. The mess before it clicks.", weight: { 6: 2, 11: 2, 12: 2, 21: 3, 28: 2, 39: 3, 48: 3, 51: 3, 52: 2 } },
        { label: "Farley making everyone break", sub: "Matt Foley, with Spade hiding his face. The Chippendales audition.", who: ["Chris Farley", "David Spade", "Adam Sandler"], weight: { 16: 3, 17: 2, 18: 4, 19: 3, 20: 2 } },
        { label: "Fallon and Sanz can't get through it", sub: "Debbie Downer. More Cowbell. The Love-ahs.", who: ["Jimmy Fallon", "Horatio Sanz", "Rachel Dratch"], weight: { 24: 2, 25: 3, 26: 3, 27: 3, 28: 3, 29: 4, 30: 2, 31: 2 } },
        { label: "Hader hiding behind his hands", sub: "Stefon, and every cue card that got changed at the last second.", who: ["Bill Hader", "Seth Meyers"], weight: { 33: 1, 34: 2, 35: 3, 36: 4, 37: 4, 38: 3 } },
        { label: "A host who can't keep it together", sub: "Gosling in Close Encounter. Gosling again in Beavis and Butt-Head.", who: ["Kate McKinnon", "Heidi Gardner", "Mikey Day"], weight: { 41: 3, 42: 1, 43: 3, 49: 4 } },
        { label: "The modern cast losing it", sub: "Lisa from Temecula. Bowen breaking. Marcello breaking.", who: ["Ego Nwodim", "Bowen Yang", "Marcello Hernández"], weight: { 44: 1, 45: 1, 46: 2, 47: 2, 48: 4, 49: 3, 50: 3, 51: 2, 52: 1 } },
      ],
    },
  },
  "commercial": {
    label: "Commercial parodies",
    sub: "The fake ad that lands harder than the sketch around it.",
    weight: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 2, 13: 2, 14: 3, 15: 3, 16: 3, 17: 3, 18: 3, 19: 2, 20: 2, 21: 2, 22: 2, 23: 2, 24: 2, 25: 2, 26: 2, 27: 2, 28: 3, 29: 2, 30: 2, 31: 3, 32: 2, 33: 2, 34: 2, 35: 2, 36: 2, 37: 2, 38: 2, 39: 2, 40: 2, 41: 2, 42: 3, 43: 2, 44: 2, 45: 2, 46: 2, 47: 3, 48: 2, 49: 2, 50: 2, 51: 2, 52: 2 },
    subQuestion: {
      id: "commercial-era",
      title: "COMMERCIALS",
      prompt: "Which fake ad do you still quote?",
      options: [
        { label: "The 70s hard sell", sub: "Bass-O-Matic. Shimmer. Little Chocolate Donuts.", who: ["Dan Aykroyd", "John Belushi", "Gilda Radner", "Chevy Chase"], weight: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2, 11: 2 } },
        { label: "80s and 90s product parody", sub: "Colon Blow. Happy Fun Ball. Schmitt's Gay.", who: ["Phil Hartman", "Chris Farley", "Adam Sandler"], weight: { 12: 2, 13: 2, 14: 3, 15: 3, 16: 3, 17: 3, 18: 3, 19: 2, 20: 2, 21: 3, 22: 2, 23: 2, 24: 2, 25: 2, 26: 2, 27: 2 } },
        { label: "2000s lifestyle parody", sub: "Mom Jeans. Taco Town. Annuale.", who: ["Tina Fey", "Amy Poehler", "Kristen Wiig"], weight: { 28: 3, 29: 2, 30: 2, 31: 3, 32: 2, 33: 3, 34: 2, 35: 2, 36: 2, 37: 2, 38: 2, 39: 2 } },
        { label: "The Totino's years", sub: "Totino's. Swiftamine. Amazon Echo Silver.", who: ["Vanessa Bayer", "Kenan Thompson"], weight: { 40: 3, 41: 3, 42: 4, 43: 2, 44: 2 } },
        { label: "Modern fake ads", sub: "Zillow. Levi's Wokes. Straight Male Friend.", weight: { 43: 2, 44: 2, 45: 2, 46: 3, 47: 3, 48: 3, 49: 2, 50: 2, 51: 2, 52: 2 } },
      ],
    },
  },
};

export const ASPECT_IDS = Object.keys(ASPECTS);

export const ASPECT_ROUND = {
  id: "lanes",
  type: "aspects",
  title: "WHAT YOU LIVE FOR",
  prompt: "What do you watch SNL for? Pick three.",
  sub: "The next three questions come from these.",
  max: 3,
  min: 3,
};

export const CAST_ROUND = {
  id: "cast",
  type: "multi-cast",
  title: "NON-NEGOTIABLES",
  prompt: "Pick up to 3 cast members you cannot live without.",
  sub: "These weigh heavier than anything else.",
  max: 3,
};

/* ------------------------------------------------------------
   THE MOMENT. Always the last question. The full list is never
   shown: the Oracle trims it to moments from the seasons still in
   the running, plus a couple of wildcards.
   ------------------------------------------------------------ */
export const MOMENT_OPTIONS = [
  { label: "Land Shark", who: ["Chevy Chase"], weight: { 1: 3, 2: 3 } },
  { label: "Two Wild and Crazy Guys", who: ["Dan Aykroyd"], weight: { 3: 3, 4: 3 } },
  { label: "The Nerds", who: ["Gilda Radner", "Bill Murray"], weight: { 4: 4 } },
  { label: "The Blues Brothers' first performance", who: ["John Belushi", "Dan Aykroyd"], weight: { 3: 4 } },
  { label: "Mister Robinson's Neighborhood", who: ["Eddie Murphy"], weight: { 7: 3, 8: 3, 9: 2 } },
  { label: "Buckwheat", who: ["Eddie Murphy"], weight: { 7: 3, 8: 3, 9: 1 } },
  { label: "Nick the Lounge Singer", who: ["Bill Murray"], weight: { 4: 1, 5: 3 } },
  { label: "Prince's first SNL performance", weight: { 6: 4 } },
  { label: "James Brown's Celebrity Hot Tub Party", who: ["Eddie Murphy"], weight: { 9: 4 } },
  { label: "Synchronized Swimming (Guest / Short)", who: ["Martin Short", "Harry Shearer", "Christopher Guest"], weight: { 10: 4 } },
  { label: "Ed Grimley", who: ["Martin Short"], weight: { 10: 3 } },
  { label: "Master Thespian (Acting!)", who: ["Jon Lovitz"], weight: { 11: 3, 12: 3, 13: 2 } },
  { label: "White Like Me", weight: { 10: 4 } },
  { label: "Church Lady", who: ["Dana Carvey"], weight: { 12: 4, 13: 3, 14: 2, 15: 1 } },
  { label: "Hans and Franz", who: ["Dana Carvey", "Kevin Nealon"], weight: { 13: 4, 14: 3, 15: 2, 17: 1 } },
  { label: "Wayne's World", who: ["Mike Myers", "Dana Carvey"], weight: { 14: 3, 15: 3, 16: 3, 17: 3 } },
  { label: "Stuart Smalley", who: ["Al Franken"], weight: { 16: 3, 17: 2 } },
  { label: "It's Pat", who: ["Julia Sweeney"], weight: { 16: 4 } },
  { label: "Coffee Talk", who: ["Mike Myers"], weight: { 17: 3, 18: 2 } },
  { label: "Matt Foley van down by the river", who: ["Chris Farley"], weight: { 18: 4 } },
  { label: "Canteen Boy with Alec Baldwin", who: ["Adam Sandler"], weight: { 19: 4 } },
  { label: "Norm's O.J. jokes at the desk", who: ["Norm Macdonald"], weight: { 20: 3, 21: 3, 22: 2 } },
  { label: "Spartan Cheerleaders", who: ["Will Ferrell", "Cheri Oteri"], weight: { 21: 3, 22: 3, 23: 2, 24: 2, 25: 2 } },
  { label: "Roxbury Guys", who: ["Will Ferrell", "Chris Kattan"], weight: { 21: 2, 22: 3, 23: 3 } },
  { label: "Mary Katherine Gallagher", who: ["Molly Shannon"], weight: { 21: 2, 22: 3, 23: 3, 24: 2 } },
  { label: "Celebrity Jeopardy", who: ["Will Ferrell", "Darrell Hammond"], weight: { 22: 2, 23: 2, 24: 2, 25: 2, 26: 2 } },
  { label: "Mango", who: ["Chris Kattan"], weight: { 23: 3, 24: 3 } },
  { label: "More Cowbell", who: ["Will Ferrell", "Jimmy Fallon"], weight: { 25: 4 } },
  { label: "Strategery", who: ["Will Ferrell", "Darrell Hammond"], weight: { 26: 4 } },
  { label: "Mayor Giuliani opens the show", weight: { 27: 4 } },
  { label: "Mom Jeans", who: ["Tina Fey", "Amy Poehler", "Rachel Dratch", "Maya Rudolph"], weight: { 28: 4 } },
  { label: "Debbie Downer", who: ["Rachel Dratch"], weight: { 29: 4 } },
  { label: "Tina and Amy take the desk", who: ["Tina Fey", "Amy Poehler"], weight: { 30: 4 } },
  { label: "Lazy Sunday", who: ["Andy Samberg", "Chris Parnell"], weight: { 31: 4 } },
  { label: "Dick in a Box", who: ["Andy Samberg"], weight: { 32: 4 } },
  { label: "Iran So Far", who: ["Andy Samberg", "Fred Armisen"], weight: { 33: 4 } },
  { label: "Sarah Palin cold opens", who: ["Amy Poehler"], weight: { 34: 4 } },
  { label: "I'm On a Boat", who: ["Andy Samberg"], weight: { 34: 4 } },
  { label: "Betty White hosts", weight: { 35: 4 } },
  { label: "Stefon at the desk", who: ["Bill Hader", "Seth Meyers"], weight: { 35: 2, 36: 3, 37: 4 } },
  { label: "The Californians", who: ["Fred Armisen", "Kristen Wiig", "Bill Hader"], weight: { 37: 3, 38: 2 } },
  { label: "Drunk Uncle", who: ["Bobby Moynihan"], weight: { 37: 2, 38: 3, 39: 3 } },
  { label: "The 40th Anniversary special", weight: { 40: 4 } },
  { label: "McKinnon's Hillary cold opens", who: ["Kate McKinnon"], weight: { 40: 2, 41: 3, 42: 3 } },
  { label: "Black Jeopardy with Tom Hanks", who: ["Kenan Thompson"], weight: { 42: 4 } },
  { label: "Hallelujah cold open", who: ["Kate McKinnon"], weight: { 42: 4 } },
  { label: "David S. Pumpkins", who: ["Bobby Moynihan", "Mikey Day"], weight: { 42: 4 } },
  { label: "Diner Lobster with Mulaney", who: ["Kenan Thompson", "Pete Davidson"], weight: { 43: 4 } },
  { label: "Pete Davidson and Dan Crenshaw", who: ["Pete Davidson"], weight: { 44: 4 } },
  { label: "Sara Lee's social media guy", who: ["Bowen Yang", "Cecily Strong"], weight: { 45: 4 } },
  { label: "Bowen Yang as the Iceberg", who: ["Bowen Yang"], weight: { 46: 4 } },
  { label: "Please Don't Destroy: Hard Seltzer", who: ["Ben Marshall", "Martin Herlihy", "John Higgins"], weight: { 47: 4 } },
  { label: "Lisa from Temecula", who: ["Ego Nwodim"], weight: { 48: 4 } },
  { label: "Bargatze's Washington Crosses the Delaware", who: ["Kenan Thompson", "Mikey Day", "Bowen Yang"], weight: { 49: 4 } },
  { label: "Domingo", who: ["Marcello Hernández", "Chloe Fineman", "Andrew Dismukes"], weight: { 50: 4 } },
  { label: "Bowen Yang's goodbye with Ariana and Cher", who: ["Bowen Yang"], weight: { 51: 4 } },
  { label: "KPop Demon Hunters with Bad Bunny", weight: { 51: 4 } },
  { label: "Dream Academy Season Two with Katseye", who: ["Grace Reiter"], weight: { 52: 4 } },
];

export const MOMENT_ROUND = {
  id: "moment",
  type: "single",
  title: "LAST ONE",
  prompt: "Pick the moment that lives in your head.",
  options: MOMENT_OPTIONS,
};

/* ------------------------------------------------------------
   THE TASTE POOL. Round 7 asks one of these: whichever would pull
   the fan's current front-runners furthest apart.

   `negate: true` means the answer costs seasons points instead of
   giving them.
   ------------------------------------------------------------ */
export const TASTE_POOL = [
  {
    id: "feel",
    type: "single",
    title: "THE FEEL",
    prompt: "When SNL is at its best, what does it feel like?",
    options: [
      { label: "A New York theater company taking risks", sub: "Loose, raw, you can feel the audience.", weight: { 1: 2, 2: 2, 3: 2, 4: 2, 5: 1, 11: 1, 20: 1, 38: 1, 39: 1, 47: 1, 48: 1 } },
      { label: "A perfectly oiled comedy machine", sub: "Every sketch lands, no fat.", weight: { 12: 2, 13: 2, 14: 3, 15: 3, 22: 2, 23: 2, 24: 2, 25: 2, 32: 3, 33: 3, 34: 2, 42: 2 } },
      { label: "A friend group throwing parties", sub: "You can feel the cast actually liking each other.", weight: { 29: 2, 30: 3, 31: 3, 32: 3, 33: 2, 36: 2, 37: 2, 39: 1, 40: 1, 47: 1 } },
      { label: "A weekly state of the union", sub: "The show metabolizing the week's news.", weight: { 27: 2, 34: 3, 41: 2, 42: 3, 43: 2, 44: 2, 46: 3, 49: 1, 50: 1 } },
      { label: "A cast built around one star", sub: "One person is clearly carrying it, and that's the appeal.", weight: { 6: 2, 7: 3, 8: 3, 9: 3, 10: 2, 16: 2, 17: 2, 18: 3, 19: 2 } },
      { label: "A show in the middle of changing", sub: "New faces, a new desk, nobody sure what it is yet.", weight: { 12: 2, 21: 3, 26: 2, 28: 2, 29: 1, 35: 2, 39: 2, 45: 2, 48: 2, 51: 2, 52: 2 } },
    ],
  },
  {
    id: "bores",
    type: "single",
    negate: true,
    lift: 4,
    title: "THE DEALBREAKER",
    prompt: "Pick the kind of SNL that puts you off.",
    sub: "What sours an episode, or makes you change the channel?",
    options: [
      { label: "Heavy political cold opens", sub: "When the show feels like the news.", weight: { 14: 1, 15: 2, 22: 1, 23: 1, 26: 2, 27: 3, 34: 4, 41: 2, 42: 4, 43: 3, 44: 2, 45: 2, 46: 3, 47: 1, 48: 1, 49: 2, 50: 3, 51: 1, 52: 1 } },
      { label: "Catchphrase characters & broad bits", sub: "Roxbury Guys. Mary Katherine. Coffee Talk.", weight: { 13: 2, 14: 2, 15: 2, 17: 2, 18: 2, 21: 2, 22: 3, 23: 3, 24: 2, 25: 2, 30: 2, 37: 2, 38: 1 } },
      { label: "Lonely Island-era digital shorts", sub: "Lazy Sunday. Dick in a Box. The pre-tape boom.", weight: { 31: 3, 32: 4, 33: 4, 34: 2, 35: 2, 36: 2, 37: 2 } },
      { label: "Weird 10-to-1 absurdity", sub: "The bits at 12:55 that feel like dares.", weight: { 28: 1, 29: 1, 35: 2, 39: 2, 40: 1, 41: 1, 47: 3, 48: 3, 49: 3, 50: 2, 51: 2, 52: 2 } },
      { label: "Game-show parodies on repeat", sub: "Celebrity Jeopardy. $25,000 Pyramid. Black Jeopardy.", weight: { 22: 2, 23: 2, 24: 2, 25: 2, 26: 2, 41: 1, 42: 3, 43: 1, 44: 1 } },
      { label: "Sandler/Farley bro-comedy energy", sub: "Opera Man. Matt Foley. Canteen Boy. The mid-90s bench.", weight: { 16: 3, 17: 3, 18: 4, 19: 3, 20: 2 } },
      { label: "Anything from the original-cast era", sub: "If it looks like the 70s or early 80s, you skip it.", weight: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 1 } },
    ],
  },
  {
    id: "alumni",
    type: "single",
    title: "OFF THE CLOCK",
    prompt: "Away from the show, which shelf have you worn out?",
    sub: "Movies and shows the cast made when they weren't in 8H.",
    options: [
      { label: "Animal House, Caddyshack, The Blues Brothers", who: ["John Belushi", "Chevy Chase", "Bill Murray", "Dan Aykroyd"], weight: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 2 } },
      { label: "48 Hrs., Trading Places, Beverly Hills Cop", who: ["Eddie Murphy"], weight: { 6: 2, 7: 3, 8: 3, 9: 3 } },
      { label: "This Is Spinal Tap, Three Amigos, The Princess Bride", who: ["Christopher Guest", "Harry Shearer", "Martin Short", "Billy Crystal"], weight: { 10: 4, 11: 1 } },
      { label: "Wayne's World, Axe Murderer, Austin Powers", who: ["Mike Myers", "Dana Carvey"], weight: { 12: 2, 13: 2, 14: 2, 15: 3, 16: 3, 17: 3, 18: 2, 19: 2, 20: 1 } },
      { label: "Tommy Boy, Billy Madison, Happy Gilmore", who: ["Chris Farley", "Adam Sandler", "David Spade"], weight: { 16: 2, 17: 2, 18: 3, 19: 3, 20: 3 } },
      { label: "Anchorman, Elf, Old School", who: ["Will Ferrell"], weight: { 21: 2, 22: 3, 23: 3, 24: 3, 25: 3, 26: 3, 27: 3 } },
      { label: "Mean Girls, Baby Mama, 30 Rock", who: ["Tina Fey", "Amy Poehler"], weight: { 26: 2, 27: 2, 28: 2, 29: 3, 30: 3, 31: 3, 32: 2, 33: 2, 34: 2 } },
      { label: "Hot Rod, MacGruber, Popstar", who: ["Andy Samberg", "Will Forte", "Bill Hader", "Kristen Wiig"], weight: { 31: 3, 32: 3, 33: 3, 34: 3, 35: 3, 36: 2, 37: 2 } },
      { label: "Bridesmaids, Barry, Documentary Now!", who: ["Kristen Wiig", "Bill Hader", "Fred Armisen", "Seth Meyers", "Maya Rudolph"], weight: { 31: 1, 32: 2, 33: 2, 34: 2, 35: 3, 36: 3, 37: 3, 38: 3 } },
      { label: "I Think You Should Leave, Detroiters, Brigsby Bear", who: ["Tim Robinson", "Kyle Mooney", "Beck Bennett"], weight: { 38: 3, 39: 3, 40: 2, 41: 2, 42: 2, 43: 2, 44: 2, 45: 2, 46: 2, 47: 2 } },
      { label: "Ghostbusters (2016), Shrill, The King of Staten Island", who: ["Kate McKinnon", "Leslie Jones", "Aidy Bryant", "Pete Davidson"], weight: { 40: 3, 41: 3, 42: 3, 43: 3, 44: 3, 45: 2, 46: 2, 47: 2 } },
      { label: "Wicked, Fire Island, The Treasure of Foggy Mountain", who: ["Bowen Yang", "Ben Marshall", "Martin Herlihy", "John Higgins"], weight: { 45: 1, 46: 2, 47: 3, 48: 3, 49: 3, 50: 3, 51: 2, 52: 1 } },
      { label: "None of these. Just the show.", weight: {}, always: true },
    ],
  },
];

/* ------------------------------------------------------------
   THE SHARP POOL. Round 8 asks one of these, chosen the same way.
   A question is skipped when the fan already answered its lane.
   ------------------------------------------------------------ */
export const SHARP_POOL = [
  {
    id: "update",
    type: "single",
    title: "WEEKEND UPDATE",
    prompt: "Best Update desk.",
    coveredBy: ["update"],
    options: [
      { label: "Chevy Chase", who: ["Chevy Chase"], weight: { 1: 3, 2: 1 } },
      { label: "Jane Curtin, with Aykroyd and then Murray", who: ["Jane Curtin", "Dan Aykroyd", "Bill Murray"], weight: { 2: 2, 3: 3, 4: 3, 5: 2 } },
      { label: "The early-80s news desks", sub: "SNL Newsbreak. Saturday Night News.", who: ["Charles Rocket", "Brad Hall"], weight: { 6: 3, 7: 3, 8: 3, 9: 3, 10: 3 } },
      { label: "Dennis Miller", who: ["Dennis Miller"], weight: { 11: 2, 12: 2, 13: 2, 14: 2, 15: 2, 16: 1 } },
      { label: "Kevin Nealon", who: ["Kevin Nealon"], weight: { 17: 3, 18: 3, 19: 3 } },
      { label: "Norm Macdonald", who: ["Norm Macdonald"], weight: { 20: 2, 21: 3, 22: 3, 23: 3 } },
      { label: "Colin Quinn", who: ["Colin Quinn"], weight: { 23: 2, 24: 3, 25: 3 } },
      { label: "Tina Fey & Jimmy Fallon", who: ["Tina Fey", "Jimmy Fallon"], weight: { 26: 3, 27: 3, 28: 3, 29: 3 } },
      { label: "Tina Fey & Amy Poehler", who: ["Tina Fey", "Amy Poehler"], weight: { 30: 3, 31: 3 } },
      { label: "Seth Meyers & Amy Poehler", who: ["Seth Meyers", "Amy Poehler"], weight: { 32: 3, 33: 3, 34: 1 } },
      { label: "Seth Meyers solo", who: ["Seth Meyers"], weight: { 34: 3, 35: 3, 36: 3, 37: 3, 38: 3 } },
      { label: "Cecily Strong & Seth Meyers", who: ["Cecily Strong", "Seth Meyers"], weight: { 39: 3 } },
      { label: "Colin Jost & Michael Che", who: ["Colin Jost", "Michael Che"], weight: { 40: 2, 41: 2, 42: 2, 43: 2, 44: 2, 45: 2, 46: 2, 47: 2, 48: 2, 49: 2, 50: 2, 51: 2, 52: 2 } },
    ],
  },
  {
    id: "sketch-type",
    type: "single",
    title: "SKETCH TYPE",
    prompt: "Pick the sketch type you can't live without.",
    coveredBy: ["recurring", "pretape"],
    options: [
      { label: "The original repertory sketches", sub: "Coneheads. Olympia Cafe. Mister Robinson's Neighborhood.", weight: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2 } },
      { label: "Recurring characters with catchphrases", sub: "Wayne's World. Spartan Cheerleaders. Stefon.", weight: { 11: 2, 12: 3, 13: 3, 14: 2, 15: 2, 16: 2, 17: 2, 18: 2, 19: 2, 20: 2, 22: 2, 23: 2, 24: 2, 25: 2, 36: 2, 37: 2, 38: 1 } },
      { label: "Game show parodies", sub: "Celebrity Jeopardy. Black Jeopardy. $25,000 Pyramid.", weight: { 22: 2, 23: 2, 24: 2, 25: 2, 26: 2, 27: 2, 41: 2, 42: 3, 43: 1, 44: 1 } },
      { label: "Political cold opens", sub: "Bush. Palin. Trump. The week's news in a wig.", weight: { 14: 1, 15: 2, 21: 1, 22: 1, 24: 1, 25: 1, 26: 1, 27: 1, 34: 3, 41: 2, 42: 3, 43: 2, 44: 1, 45: 1, 46: 2, 47: 1, 48: 1, 49: 1 } },
      { label: "Digital shorts and pre-tapes", sub: "Lazy Sunday. Dick in a Box. Please Don't Destroy.", weight: { 31: 3, 32: 3, 33: 2, 34: 1, 35: 1, 36: 1, 37: 1, 47: 2, 48: 1, 49: 1, 50: 1, 51: 1, 52: 1 } },
      { label: "The weird one near the end", sub: "Forte alone. Mooney dying on purpose. Sarah Sherman.", weight: { 28: 1, 29: 1, 30: 1, 31: 1, 32: 1, 33: 2, 34: 1, 35: 2, 38: 1, 39: 2, 40: 1, 41: 1, 47: 3, 48: 2, 49: 2, 51: 1, 52: 1 } },
      { label: "Host-elevating sketches", sub: "Walken. Timberlake. Tom Hanks. Mulaney as host.", weight: { 22: 1, 23: 1, 24: 1, 25: 2, 26: 1, 27: 1, 31: 1, 32: 2, 37: 2, 38: 1, 41: 1, 42: 2, 43: 2, 44: 2 } },
    ],
  },
  {
    id: "host-era",
    type: "single",
    title: "THE HOST",
    prompt: "Which kind of host episode do you live for?",
    coveredBy: ["host"],
    options: ASPECTS.host.subQuestion.options,
  },
  {
    id: "impression",
    type: "single",
    title: "THE PRESIDENT",
    prompt: "Pick the political SNL you'd watch on loop.",
    coveredBy: ["topical", "cold-open"],
    options: ASPECTS.topical.subQuestion.options,
  },
  {
    id: "ten-to-one",
    type: "single",
    title: "10-TO-1",
    prompt: "It's 12:55. What do you want the last sketch to be?",
    coveredBy: ["ten-to-one"],
    options: ASPECTS["ten-to-one"].subQuestion.options,
  },
];

// Every question that hands out season points, in one list. Used to work out
// how much attention each season gets across the whole quiz.
export const ALL_SCORING_QUESTIONS = [
  ...ASPECT_IDS.map((id) => ASPECTS[id].subQuestion),
  ...TASTE_POOL,
  ...SHARP_POOL,
  MOMENT_ROUND,
];
