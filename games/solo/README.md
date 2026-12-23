# Solo

Fill the grid so every row, column and block holds each number once. Also known as Sudoku.

- **Written by:** Simon Tatham, for [Simon Tatham's Portable Puzzle Collection](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/). It is also in the Puzzles Reloaded app.
- **Licence:** MIT, in `LICENCE.txt`. Keep that file with the game.
- **Saved games:** browser storage key `puzzle-library:solo`. Never rename it.

`index.html` and `game.js` are built files, so changes made to them here get overwritten. To change the game, edit `engine/puzzles/solo.c` (rules, puzzle generator, drawing) or its entry in `engine/catalogue.json` (name and instructions), then rebuild. See [engine/README.md](../../engine/README.md).
