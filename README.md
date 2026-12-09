# The SNL Oracle

Tell the Oracle what you love about *Saturday Night Live*. It names your peak season, guesses your age, and hands you a rewatch list.

Live at [studio8h.fan](https://studio8h.fan). An unaffiliated fan project.

## The quiz

Nine questions. About two minutes.

| Round | What it asks | What it is for |
| --- | --- | --- |
| 1 | Monday morning at school. What was everybody quoting? | Dates the fan. It gives no season any points. |
| 2 | What do you watch SNL for? Pick three of eleven. | Sets the baseline and chooses the next three questions. |
| 3 to 5 | One follow-up for each of the three, in the order picked. | The bulk of the season scoring. |
| 6 | Up to three cast members you cannot live without. | The heaviest round. The Oracle shows nine likely faces first. |
| 7 | One taste question: the feel, the dealbreaker, or what the cast made after SNL. | Chosen for this fan. The answer list is shown whole. |
| 8 | One sharp question from the lanes the fan did not pick. | Chosen for this fan. The answer list is shown whole. |
| 9 | The moment that lives in your head. | The list is cut down to seasons still in the running. |

The 52 lights across the top are the 52 seasons in order, 1975 on the left and this season on the right. They switch off as seasons fall out of reach, and a light that goes out stays out. The last one lit is the answer. The line under the lights says how many are left and how many the last answer switched off.

## The result

- The peak season, with its cast and a one-line name for the year.
- The fan's type.
- **Three things you didn't tell it:**
  - An age guess. It checks Lorne Michaels's theory (your favorite cast is the one from high school) against the Monday quote and says whether the theory held.
  - The cast member the fan left out, found in the answers they gave.
  - Where to go next: a season at least eight years away where the fan's favorites have an heir.
- A share image, a rewatch list, Peacock and YouTube links, and two runners-up.

Arrive on a friend's link and the result also says how far apart the two of you are.

## How it decides

All of it lives in `src/logic.js`, with the data in `src/data/`.

- **Scoring.** Every lane and every answer carries hand-written weights by season. Lanes count 4 times their weight and answers 5 times, each divided by a per-season divisor so famous seasons do not win by being mentioned more.
- **Cast.** A pick is worth `24 / sqrt(seasons in the cast)` points to each of that person's seasons, capped at 15, so three long-tenured picks cannot drown out everything else. A performer's first two seasons count for less, except in years when the whole cast was new.
- **Rounds 7 and 8.** For each question still available, the Oracle works out how far apart the leading seasons would land if a fan of each one answered it. It asks the question that separates them most.
- **Round 9.** The moment list keeps the moments from the leading seasons plus two wildcards.
- **Readings.** `readAge`, `fourthFace`, and `nextEra` in `src/logic.js`. The hand-off table behind "where to go next" is `KINDRED` in `src/data/cast.js`.

A quiz is a list of picks, and the next question is worked out from that list. Back drops the last pick. A refresh picks up where the fan left off.

## Where things are

```
src/
  data/seasons.js      52 seasons: years, a name for each year, a one-line tag
  data/cast.js         176 cast members and their seasons, billing order, hand-off table
  data/questions.js    every question and answer, with weights
  data/sketches.js     204 sketches for the rewatch lists
  data/eggs.js         the running order, the character search, and the other easter eggs
  logic.js             scoring, question choice, the marquee, the readings
  components/          Marquee, Rounds, Results
  lib/photos.js        cast photos from Wikipedia, with a licence check
  lib/share.js         the share image, in three shapes
  lib/address.js       where a result lives: /s/32?a=pretape
  index.css            the whole look, as one plain stylesheet
public/share/          one link picture per season, drawn by audit/link-previews.mjs
vite.config.js         writes a page for every season at build time, so pasted links preview properly
audit/
  sim.js               the simulator. Run it after any change to the data or the logic.
  link-previews.mjs    redraws the 52 link pictures
```

## Check the logic

```bash
node audit/sim.js
```

It checks the data for mistakes, plays 20,000 random quizzes, plays simulated fans of every season to see whether their season comes back, and prints the targets next to the results. `audit/README.md` has the current numbers.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs to dist/
```

Every push to `main` deploys to studio8h.fan through Vercel. Pushes to other branches get a preview address.

## Sharing

The share image has to make sense to someone who has never seen the site. Every shape says the same four things in plain words: the show, how many seasons it has had, whose result this is, and where to get one.

- **Post**, 1080 x 1350. The default. It holds up as a feed post without a caption.
- **Story**, 1080 x 1920. Nothing sits in the top or bottom 260px, where story apps put their own controls.
- **Link picture**, 1200 x 630. What shows under a result link pasted into a chat or a post.

A result lives at `/s/32?a=pretape`. The site is one page, and the robots that build link previews never run it, so the build writes a small page for every season (`vite.config.js`) whose head already names the season and points at that season's picture in `public/share/`. Old links of the form `/?s=32&a=pretape` still open. They get the generic picture.

**When a season is added or a year name changes**, redraw the link pictures and commit them:

```bash
node audit/link-previews.mjs     # the file's first lines say what it needs
```

A season with no picture falls back to the generic one, and the simulator's data check says which are missing.

## Photos and data

- Cast photos load from Wikipedia when the page opens. Only freely licensed photos are shown, and only when the page describes a performer. Everyone else gets a monogram.
- Photos do not load inside a claude.ai artifact preview. They load everywhere else.
- Cast tenures, season notes, and sketch dates are hand-curated and error-prone. Check them against the show's Wikipedia season pages before trusting a change.
- Streaming links go to the season on Peacock and to a YouTube search.

## The look

The show runs on cue cards: white poster board, black marker, held up in a dark studio and pulled away one at a time. So every question is a card on a black stage, the result is the last card in the stack, and the string of lights above them is the marquee.

- Two flat fields, stage and paper. No gradients, shadows, glows, outlines, or hairlines.
- One typeface, Bricolage Grotesque, in five sizes. The condensed heavy cut is for the name, the season number, and the two title cards.
- One accent, amber: the lit bulbs, the answer you tapped, and the button that moves you forward.
- Square corners. Nothing readable under 14px. Tap targets 48px or taller.
- Cast photos are shown in greyscale so two hundred different Wikipedia portraits read as one set. A picked face goes back to colour.

`audit/README.md` has the design audit that led here.

## Easter eggs

They live in `src/data/eggs.js`. None of them change a result.

- Each card carries the slot it would have in an episode, from the cold open at 11:30 to the 12:55 sketch. The result is Goodnights at 1:00.
- After the first answer, the cold open ends the way every cold open ends.
- Type a character into the cast search and it finds who played them. Type someone who was never in the cast and it says so.
- The fifth time through earns a place in the Five-Timers Club.
- The footer signs off the way the Update desk used to.
- From 11:30 Saturday night to 1:00, New York time, the first screen mentions that the show is on.

## Tech

Vite and React 18. No CSS framework. The typeface is bundled with the site through `@fontsource-variable`, so nothing is fetched from a font service.

## License

MIT.
