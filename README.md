# Puzzle Library

Calm, ad-free puzzle games for friends, made by Susan with Claude.

**Play:** https://puzzle-library.susan-andrews.workers.dev (hosted on Cloudflare, which updates itself from this repository's main branch).

## Games

The front page sorts games into sections. More sections, such as memory games and word games, can be added as they are built.

### Deduction

There is always a clue somewhere to work out your next step.

| Game | What it is | Folder |
|---|---|---|
| Solo (Sudoku) | Fill the grid so every row, column and block holds each number once. | [games/solo](games/solo) |
| Boats (Battleships) | Find the hidden fleet using the counts along the edges. | [games/boats](games/boats) |
| Towers (Skyscrapers) | Place towers so each edge clue counts how many you can see. | [games/towers](games/towers) |
| Tracks (Train Tracks) | Lay one railway line from A to B that matches the counts. | [games/tracks](games/tracks) |
| Magnets | Place magnets so the plus and minus counts come out right. | [games/magnets](games/magnets) |
| Tents (Tents and Trees) | Pitch a tent beside every tree, with no two tents touching. | [games/tents](games/tents) |

### Trial and error

| Game | What it is | Folder |
|---|---|---|
| Assort | Sort coloured water, sand and beads until every container holds one colour. | [games/assort](games/assort) |
| Galaxies (Tentai Show) | Divide the grid into symmetrical regions, one around each dot. | [games/galaxies](games/galaxies) |

## How this library is organised

- `index.html` is the front page that lists the games.
- Each game lives in its own folder under `games/`, with an `index.html` (the game) and a `README.md` (rules, design choices and ideas).
- `games/shared/` holds the page design, touch controls and autosave used by the seven games adapted from Simon Tatham's Portable Puzzle Collection.
- `engine/` holds the source code of those seven games and the script that builds them. It isn't published on the website. See [engine/README.md](engine/README.md).
- To add a game: make a new folder under `games/`, then add a card for it to the right section of `index.html` and a row to the table above.

## Rules of the house

- Quiet and grown-up: no sounds, adverts or pop-ups.
- Every game works by just opening its `index.html` in a browser.
- Every game works by touch, fits a phone screen and runs without a connection.
- Borrowed games need a licence that allows changes and app store use, and keep their author's credit.
- Saved progress uses each game's own storage key. Never rename a key once friends are playing (Assort's is `decant-v1`; the adapted games use `puzzle-library:` and the game's folder name).
