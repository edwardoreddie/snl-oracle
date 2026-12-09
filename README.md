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
- A share card, a rewatch list, Peacock and YouTube links, and two runners-up.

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
  logic.js             scoring, question choice, the marquee, the readings
  components/          Marquee, Rounds, Results
  lib/photos.js        cast photos from Wikipedia, with a licence check
  lib/story.js         the share image
  index.css            the whole look, as one plain stylesheet
audit/
  sim.js               the simulator. Run it after any change to the data or the logic.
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

## Photos and data

- Cast photos load from Wikipedia when the page opens. Only freely licensed photos are shown, and only when the page describes a performer. Everyone else gets a monogram.
- Photos do not load inside a claude.ai artifact preview. They load everywhere else.
- Cast tenures, season notes, and sketch dates are hand-curated and error-prone. Check them against the show's Wikipedia season pages before trusting a change.
- Streaming links go to the season on Peacock and to a YouTube search.

## Tech

Vite and React 18. No CSS framework. Fonts (Limelight, Archivo Black, DM Mono, Newsreader) are bundled with the site through `@fontsource`.

## License

MIT.
