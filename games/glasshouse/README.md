# Glasshouse

A calm pin-pull puzzle set in a Victorian glasshouse. Pull brass pins and work copper trapdoors in the right order so that water, soil and compost reach a seedling, while stones and neat fertiliser are kept off it. Designed by Susan with Claude on 20 December 2026, as an original game for the Puzzle Library.

## Files

- `index.html`: the page, drawing and controls.
- `engine.js`: the falling-material simulation. It has no drawing, so the level checker can use it too.
- `levels.js`: the levels, each drawn as a little picture made of letters (the key is at the top of the file).
- `check-levels.js`: the level checker. Run `node games/glasshouse/check-levels.js` to test every level, or add a level number. It tries every order of moves, waiting for things to settle after each, and reports the best number of leaves and how many orders go wrong. To see the board after some moves, add them, e.g. `node games/glasshouse/check-levels.js 8 AA4231`.

## Rules

- **Win:** the plant drinks enough water and is not harmed. Then the level is saved.
- **Leaves (up to three):** one for saving the plant, one for watering it well, one for feeding it so it blooms.
- **Lose:** a stone touches the plant (flattened) or neat fertiliser touches it (scorched).
- If the plant is saved but pins remain, a **Finish** button banks the leaves. A level with three leaves finishes by itself.

## Materials and how they mix

| Material | What it does |
|---|---|
| Water | Flows and levels out. The plant drinks it. |
| Soil | Falls and piles up. Soaks up water and passes the moisture down to the roots, so a soil blanket protects the plant and still waters it. |
| Compost | Like soil, but feeds the plant. Water that runs through compost carries its goodness down. |
| Stones | Fall and pile. Flatten the plant. Sink through water. |
| Fertiliser | Scorches the plant if neat. Touching soil or compost, it turns to compost. Touching water, it dissolves into plant food. |
| Plant food | A liquid that waters and feeds at once. |

## Machines

- **Pins** (brass): tap to pull out for good.
- **Trapdoors** (copper): tap to swing open, tap again to close if nothing is in the way.

## The plan for 40 levels

A new machine and a new material or rule arrive about every five levels.

| Levels | New machine | New material or rule | Status |
|---|---|---|---|
| 1–5 | Straight pins | Soil, water, stones, compost | Built |
| 6–10 | Trapdoors | Fertiliser: neat scorches, on soil makes compost; plant food | Built |
| 11–15 | Levers and seesaws, which tip when something heavy lands | Water + fertiliser = plant food (properly taught) | Planned |
| 16–20 | Cogs: turn one wheel and a gate swings | Cement + water = solid slab | Planned |
| 21–25 | Pulleys: a bucket fills and lifts a gate | Slugs (avoid grit, drown in puddles) | Planned |
| 26–30 | Taps and pipes | Frost freezes water; the heat lamp melts it | Planned |
| 31–35 | Turntables that tip a whole shelf | Aphids and ladybirds (ladybirds fly off if released too early) | Planned |
| 36–40 | Nothing new | Finale levels mixing everything | Planned |

## The look

Inspired by a watercolour of a Victorian conservatory that Susan shared: copper ironwork, arched glass, misty greens and a red bloom. Everything is drawn in code, so there are no image files. Each level is one bay of the glasshouse with its front glass taken away. Pins are brass rods with knob handles; trapdoors are copper planks on a hinge.

## Design choices to keep

- Quiet and grown-up, like Assort: no sounds, adverts or pop-ups.
- Every level must pass the checker with three leaves possible before it is added.
- Keep the storage key `glasshouse-v1`. Changing it would lose saved progress.
- Changing the simulation in `engine.js` can change how every level plays. Run the checker afterwards.
- Check changes with Susan before publishing.

## Known limits

- The checker assumes you wait for things to settle between moves. Pulling pins while things are still falling can turn out differently.
- In a few levels a pin is a decoy that is best left alone (level 5 says so in its tip).
- Susan may sketch levels later. A level is just a picture of letters in `levels.js`, so a sketch on squared paper turns into one easily.
