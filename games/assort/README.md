# Assort

"An Assorted Sorting game": a calm, ad-free sorting puzzle for Susan and friends. It is a standalone game, just for fun, and is not part of Grammatik Grand Prix. It was first called Decant and was renamed on 4 December 2026.

## Where things are

- **This copy:** `games/assort/index.html` in the puzzle-library repo, the whole game in one file (HTML, CSS and JavaScript, about 520 lines, no build step). Copied on 15 December 2026.
- **Original on Susan's laptop:** `OneDrive\Documents\Claude Creations\Assort\index.html`, last changed 4 December 2026.
- **Published game:** https://claude.ai/artifact/SXEVq8FbNP8cmt226YRiWt
- **Session that built it:** "Colored sand puzzle game" in Claude Code on the laptop, listed under the Grammatik Grand Prix folder.

To play offline, open `index.html` in a browser. Progress is saved in that browser. The fonts come from Google, so offline it falls back to standard ones.

## What is built

- **Three kinds of level in turn:** water in bottles (walnut shelf), sand in jars (desert landscape), beads on brass rods (velvet curtain). Each has its own 12-colour palette.
- **Difficulty:** water gentlest, sand trickier, beads toughest, shown by one to three diamonds. Levels start with 3 colours and add one every 4 levels, up to 12 at level 37. Sand has one spare jar up to 5 colours and beads one spare rod up to 7 colours; otherwise there are two spares.
- **Hidden layers:** every 4th level, then every even level from 38.
- **Puzzle choice:** every puzzle is checked to be solvable. A simulated player who doesn't plan ahead scores how risky each candidate is. A level number always gives the same puzzle, so friends play identical shelves.
- **Scoring:** 40 points plus 10 per colour, plus 30 for hidden levels. Finishing within par adds up to half as much again, fading to nothing at twice par. Hints cost 15 points each.
- **Undo and Restart:** undo is unlimited but undone moves still count. Restart sets moves to 0, clears the undo history and covers hidden layers again. Hints used still count.
- **Fast play:** taps during a pour are queued and speed it up.
- **Friends table:** live level, score, hints and last played. Friends need to be invited as Editors for their own scores to appear.
- **Other:** progress codes for moving between devices, a desktop-app install button, and a home-screen tip for phones.

## Design choices to keep

- Quiet and grown-up: no sounds, adverts or pop-ups, and no extra-bottle button.
- Early water levels stay gentle.
- Check changes with Susan before publishing.
- Keep the storage key `decant-v1`. Changing it would lose saved progress.
- Changing the puzzle generator changes every level that players haven't started yet.

## Not confirmed in the session

- The friends table and score syncing were not tested on the live page during the build.
- The desktop install step and the iPhone wording were not tested on real devices by Claude.

## Ideas not started

- Make it a proper app, which Susan said she might start on. The suggested order was:
  1. Git and GitHub.
  2. An installable web app on its own hosting, with offline play, bundled fonts and the bottle icon. The friends table would be off at first.
  3. Supabase or Firebase to bring the friends table back, because it currently relies on Claude's database and sign-in.
  4. Capacitor and the app stores, only if wanted.
- Deeper bottles or other new level types. The number of colours stops rising at level 37.
- Split the single file into parts and add automated tests.
- Hints for beads suggest one bead at a time, even when a run could move together.

## Online in the puzzle library

On the library's own website the friends table is switched off, because it relies on Claude's shared database. Progress there is saved separately from progress on the Claude artifact.
