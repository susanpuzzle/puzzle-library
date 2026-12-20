# Puzzle Library

Calm, ad-free puzzle games for friends, made by Susan with Claude.

**Play:** the games are online at this repository's GitHub Pages link (see the "About" box on the right of the repository page).

## Games

| Game | What it is | Folder |
|---|---|---|
| Assort | Sort coloured water, sand and beads until every container holds one colour. | [games/assort](games/assort) |

## How this library is organised

- `index.html` is the front page that lists the games.
- Each game lives in its own folder under `games/`, with an `index.html` (the game) and a `README.md` (rules, design choices and ideas).
- To add a game: make a new folder under `games/`, then add a card for it to `index.html` and a row to the table above.

## Rules of the house

- Quiet and grown-up: no sounds, adverts or pop-ups.
- Every game works by just opening its `index.html` in a browser. No build step.
- Saved progress uses each game's own storage key. Never rename a key once friends are playing (Assort's is `decant-v1`).
