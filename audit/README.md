# Audit notes

## What is current

`sim.js` is the check. Run `node audit/sim.js` after any change to the data or the logic. It prints each result next to its target.

The other four files in this folder are the September 2026 audit. They describe the first version of the quiz and are kept for history. Where they disagree with the code, the code is right.

## The December 2026 rebuild

### Why

A from-scratch read of the September quiz found four problems.

- Most questions were "which era do you like?" asked a different way each time. The answer lists were long and padded with era labels.
- The four "adaptive" rounds rotated through a fixed list. The quiz did not look at the fan's front-runners before asking.
- The result repeated what the fan had typed in. Nothing on it was a guess.
- The age guess sat four screens down and only did Lorne's arithmetic. A fan who stayed with the show past high school got an age 10 to 15 years too young.

### What changed

- **Round 1 is new.** "Monday morning at school. What was everybody quoting?" dates the fan without asking. It scores nothing.
- **The four rotating rounds became three chosen ones.** Rounds 7 and 8 are picked by how far apart the leading seasons would land on each question. Round 9 is always the moment, cut down to the seasons still in the running.
- **Three readings on the result.** The age guess with a verdict on Lorne's theory, the cast member left out, and where to go next.
- **The marquee.** 52 lights, one per season, in order from 1975. They switch off as seasons fall out of reach, and the line underneath says what each answer did.
- **Season 52 and its cast.** Fifteen returning tenures extended, Saidah Belo-Osagie and Grace Reiter added, six Season 52 sketches in the catalog.
- **Data fixes.** Hot Tub moved to Season 9, Mango to Season 23, eight season tags corrected, several sketch dates corrected, vague sketch titles replaced with real ones.
- **Cast scoring.** A performer's first two seasons count for less, except in the four years the cast was rebuilt from nothing (Seasons 1, 11, 12, 21).
- **Usability.** A Back button, progress that survives a refresh, a cast round that fits in a screen and a half, and the tip button held back until the readings have been seen.
- **Under the hood.** One 1,500-line file became data files, a logic file, and three components. Tailwind and the Google Fonts request are gone.

### Numbers

From `node audit/sim.js`, December 9, 2026.

| Check | September | Now | Target |
| --- | --- | --- | --- |
| Simulated fan gets their exact season back (light noise) | 79.5% | 88.9% | above 75% |
| Within one season (light noise) | 94.7% | 96.7% | above 93% |
| Exact season (heavy noise) | 71.5% | 80.2% | |
| Within one season (heavy noise) | 89.5% | 91.7% | |
| Largest share of random quizzes won by one season | 5.9% | 5.9% | under 8% |
| Seasons that almost never win | 0 | 0 | 0 |
| Named fan profiles landing in their era | 5 of 5 | 5 of 5 | 5 of 5 |
| A star-picking fan finds a pick in the hunch row | not measured | 92.3% | above 90% |
| Count on the marquee rises between rounds | not measured | 0.2% | rare |

"Simulated fan" means a made-up fan of one season who answers the way the weight tables say that fan would, with some random answers mixed in. It measures whether the quiz is consistent with its own data. It does not measure whether real people agree with the result.

### Changed after Eddie's first look (December 9)

- **Answer lists in rounds 7 and 8 are shown whole.** They had been cut down to the answers that fit the fan's front-runners. That hid Norm Macdonald from "Best Update desk" for a 2000s fan 43% of the time the question came up. Only the 58-answer moment round is cut down now. Recovery went up a point.
- **The lights run in season order with years underneath.** They had been scattered so the era could not be read off the position, and nobody could tell what they were.

### The design audit (December 9)

Eddie's note: "I don't want this at all to look like AI design. Really audit the design." The first December look was measured with the taste skill's linter and inspector, and it was a catalogue of the things generated pages do by default.

| Tell | Before | After |
| --- | --- | --- |
| Small labels above headings | 4 | 0 |
| Tiny uppercase letter-spaced labels | on every screen | 0 |
| Monospace type | all labels | 0 |
| Star and arrow glyphs used as decoration | 6 | 0 |
| Gradients | 4 | 0 |
| Shadows and glows | 9 | 0 |
| Hairline rules | 9 | 0 |
| Boxes drawn with a 1px outline | 12 on the first screen | 0 |
| Typefaces | 4 | 1 |
| Body text size the inspector measured | 12px | 16px |
| Inspector result on the first screen | 10 fail, 5 warn | 1 fail, 2 warn |

The one failure left is real: the first screen has no photographs. The cast photos only appear from the cast round on, and a licensed picture of 30 Rock could not be fetched from the build sandbox. The two warnings are defended: the answer bars are the buttons on the first screen, and there is no honest video clip to use.

Taking the tells out is half of it. What went in their place is one idea from the show itself: cue cards on a dark stage, pulled one at a time, with the marquee lights above. README has the rules the stylesheet keeps.

The direction was dealt by the skill ("the page is the object", seed 1578967860). The dealt palette was oxblood on grey. The proportions were kept and the colours were taken from the subject: poster-board white, marker black, stage black, and bulb amber. The dealt hero needed a photograph of the room, which does not exist, so the first card takes its place.

### The easter eggs (December 9)

Six small things, listed in the main README, all in `src/data/eggs.js`. Section 10 of the simulator checks them: every performer an egg names is in the cast table, nobody called "never in the cast" is in it, and typing all 176 cast names letter by letter trips nothing but "pat". That last check exists because the first version answered a search for "chris" with a line about Christopher Walken.

### The share image (December 9)

Eddie's note after going live: the share card shows the season but gives a stranger no idea what they are looking at, and it should be able to live as a post by itself.

What was wrong with the first one:

- It never said "Saturday Night Live" in words a stranger could read at a glance, and its top line ("The last light on is my season.") only made sense to someone who had taken the quiz.
- The Oracle's line about the fan sat on the card unlabeled, so "you were there" read as if it were talking to the viewer.
- It only came in the story shape, and the address sat in the bottom band where story apps draw their reply bar on some phones.
- A pasted result link showed the same generic picture for every season.

What changed:

- Every shape now carries the show's name, the count of seasons, the result, the Oracle's line labeled as the Oracle's, a question for the viewer, and the address.
- There is a feed post shape, and the story keeps everything out of the top and bottom 260px.
- The result page shows the picture before it is shared, with a choice of shape.
- A result now lives at `/s/32?a=pretape`, and every season has a page and a picture of its own for link previews.

Checked by drawing all 52 seasons with all 11 type names in both portrait shapes, and all 52 link pictures: 1,196 images, no text outside its frame or safe zone. The season number is never under 300px tall on a post or 350px on a story.

After it went live the same day, all 52 season pages were fetched from studio8h.fan: each answers at `/s/<N>` with its own title and its own picture, and a result link opens as a friend's result in both the new and the old form.

Not checked: how each social app actually crops or covers these on a real phone, and what a pasted link looks like inside each app. The safe zones are the commonly published ones, not something measured here.

### Judgment calls worth a second opinion

These are opinions. Each one is a single table or list that is easy to change.

- **The Monday quotes** (`MONDAY_ROUND` in `src/data/questions.js`). Eleven quotes and the years each one was in the hallways.
- **The hand-off table** (`KINDRED` in `src/data/cast.js`). Nine lineages that say who a fan of one performer should look for in another era.
- **Top billing** (`MARQUEE` in `src/data/cast.js`). The order names appear on a season's cast line.
- **The 52 year names** (`title` in `src/data/seasons.js`). "The Dick in a Box year" and 51 others.
- **The rewritten answer lists** for hosts, pre-tapes, 10-to-1, politics, and breaking.
- **The dealbreaker question** is now asked only when it would separate the front-runners, which is about one fan in six.

### What is not known

- **How often the age guess is right for real people.** The site has no analytics. The "How close?" buttons on the age card do not report anywhere yet.
- **Cast photos on the deployed site.** The photo code was run against the live Wikipedia API from a browser on December 9: 136 of 176 cast members get a photo and the other 40 get a monogram. The description check turned away a snooker player and a football player who share a name with a cast member. After the rebuild went live on December 9 it was watched on studio8h.fan in a desktop browser: every photo asked for in a full run of the quiz loaded, 9 of 9 in the cast round and 7 of 7 on the result.
- **Sketch references added in December** were checked by search where they were risky, and the rest come from memory of the show. Fans will find mistakes. The feedback link is on every result.
