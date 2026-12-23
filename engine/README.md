# Engine

Source code for the seven games adapted from [Simon Tatham's Portable Puzzle Collection](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/), which is also what the [Puzzles Reloaded](https://github.com/KyleDSwarner/puzzles-reloaded) iPhone app is built on. The app itself is written for iPhones and can't run in a browser, so these games are built from the same puzzle code with a new web page around it.

## What is here

- `puzzles/`: one C file per game, holding its rules, puzzle generator and drawing. Unchanged from the originals.
- `core/`: code the games share. Unchanged from the originals.
- `web/`: connects the C code to a web page. `emcc.c`, `emccpre.js` and `emcclib.js` are Simon Tatham's, with small additions marked "Puzzle Library". `page.html` is ours.
- `catalogue.json`: each game's name, instructions, author and tap labels.
- `build.py`: builds everything into `games/`.

The page design and touch controls are in `games/shared/` and need no rebuild.

## Building

Install [Emscripten](https://emscripten.org/docs/getting_started/downloads.html), then run `python3 engine/build.py`, or `python3 engine/build.py tents` for one game. Last built with Emscripten 7.0.5.

## Adding another game from the collection

1. Copy its `.c` file into `puzzles/`. Loopy also needs `grid`, `hat`, `penrose`, `spectre` and `loopgen` files, and Pearl needs `loopgen`; these were left out of `core/`.
2. Add an entry to `catalogue.json` and run `build.py`.
3. Add a `thumb.png` and `README.md` to its folder, a card to the front page and a row to the main README.

## Where the code came from

- Simon Tatham's collection at commit `7ad37c6` (22 May 2026), taken from the history in github.com/somoel/puzzles-mp because the original server couldn't be reached from the build machine.
- Boats, by Lennard Sprong, from github.com/x-sheep/puzzles-unreleased at commit `6e2d2b0`, the version Puzzles Reloaded uses.

All of it is under the MIT licence in `LICENCE`, which allows changing, sharing and selling it, including through app stores, as long as that licence and its list of authors stay with it.
