# Glasshouse

A calm pin-pull puzzle set in a Victorian glasshouse. Tip watering cans, bottles, buckets and sacks, pull brass pins and open wooden flaps in the right order, so that water and plant food reach a potted pelargonium while pebbles and neat plant feed are kept off it. Designed by Susan with Claude in December 2026, as an original game for the Puzzle Library.

## Files

- `index.html`: the page and controls.
- `engine.js`: the simulation of falling and flowing materials. It has no drawing, so the level checker can use it too.
- `art.js`: all the drawing: the conservatory, the greenhouse objects, the liquids and the plant.
- `levels.js`: the levels. Each is a list of greenhouse objects with positions; the key is at the top of the file.
- `check-levels.js`: the level checker. Run `node games/glasshouse/check-levels.js` to test every level, or add a level number. It tries every order of moves, waiting for things to settle after each, and reports the best number of leaves and how many orders go wrong. To see the board after some moves, add them, e.g. `node games/glasshouse/check-levels.js 8 AB12` (use `-` for the starting board).

## Rules

- **Win:** the plant drinks enough water and is not harmed. Then the level is saved.
- **Leaves (up to three):** one for saving the plant, one for watering it well, one for feeding it so it flowers.
- **Lose:** a pebble lands on the plant (flattened) or neat plant feed touches it (scorched).
- Only what lands inside the pot's rim counts as a drink. Water can fall through the leaves; pebbles and feed must not.
- If the plant is saved but moves remain, a **Finish** button banks the leaves. A level with three leaves finishes by itself.

## Materials

| Material | What it does |
|---|---|
| Water | Flows, runs down gutters and levels out. Seeps through a layer of pebbles or compost. |
| Plant feed | A liquid. Neat, it scorches the plant. Dropped into water (or into plant food) it is diluted into plant food. |
| Plant food | Waters and feeds at once. |
| Compost | Falls and piles. Feeds the plant. Harmless to the leaves. |
| Pebbles | Fall, pile, roll down sloping gutters and sink through water. They flatten the plant. |

## Things in the glasshouse

- **Levers with red knobs**: tap to tip the watering can, bottle, bucket or sack they hold.
- **Brass pins**: tap the ring to pull a pin out for good.
- **Wooden flaps** (with a red knob underneath): tap to open, tap again to shut if nothing is lying in the way.
- **Netting, a garden fork, a perforated gutter**: liquids pass through; pebbles and compost don't.
- **An empty flowerpot**: catches pebbles and lets water drip out of its hole.
- **Gutters, spades and funnels**: carry things along; zinc trays hold water.
- **Drains** in the floor take away whatever goes down them.

## The levels so far

| No. | Name | What it teaches |
|---|---|---|
| 1 | First drink | Tipping a watering can; compost makes it flower |
| 2 | Pebbles away | A pin fills a gap in a gutter: send pebbles past before opening it |
| 3 | Through the netting | Netting stops pebbles; read the labels |
| 4 | Feed, not neat | Feed must go into water before the plug comes out |
| 5 | The hanging pot | An empty flowerpot catches pebbles; mix feed in the tray first |
| 6 | Trapdoor | Flaps open and shut; shut it again before the pebbles come |
| 7 | Mixing tray | Water and feed meet on a closed flap; a fork stops pebbles |
| 8 | Clear the hopper | Release the pebbles down the right path before the water |
| 9 | Potting bench | Mixing in a funnel, plus a trapdoor in a gutter |
| 10 | The whole glasshouse | A finale using everything so far, with a perforated gutter |

## The plan for 40 levels

A new machine and a new material or rule arrive about every five levels.

| Levels | New machine | New material or rule | Status |
|---|---|---|---|
| 1–5 | Levers that tip vessels, straight pins | Water, compost, pebbles, liquid feed, netting, flowerpots | Built |
| 6–10 | Wooden flaps | Mixing feed in trays and funnels, forks, perforated gutters | Built |
| 11–15 | Seesaws, which tip when something heavy lands | | Planned |
| 16–20 | Cogs: turn one wheel and a gate swings | Cement + water = solid slab | Planned |
| 21–25 | Pulleys: a bucket fills and lifts a gate | Slugs (avoid grit, drown in puddles) | Planned |
| 26–30 | Taps and pipes | Frost freezes water; the heat lamp melts it | Planned |
| 31–35 | Turntables that tip a whole shelf | Aphids and ladybirds (ladybirds fly off if released too early) | Planned |
| 36–40 | Nothing new | Finale levels mixing everything | Planned |

## The look

Inspired by a watercolour of a Victorian conservatory that Susan shared: copper arches and glazing bars, roundels, trailing ivy, a brick dwarf wall, ferns and red pelargoniums. Everything is drawn in code at full screen resolution, so there are no image files. The puzzles are made from real greenhouse things: shelves, potting tables, watering cans, gutters, trays, flowerpots, netting, forks and spades.

## Design choices to keep

- Quiet and grown-up: no sounds, adverts or pop-ups.
- Controls are big enough to tap on a phone (red knobs on levers and flaps).
- Every level must pass the checker with three leaves possible before it is added.
- Keep the storage key `glasshouse-v1`. Changing it would lose saved progress.
- Changing the simulation in `engine.js` can change how every level plays. Run the checker afterwards.
- Check changes with Susan before publishing.

## Known limits

- The checker assumes you wait for things to settle between moves. Acting while things are still moving can turn out differently.
- Some vessels are decoys, best left alone.
- Susan may sketch levels later. A level is a list of objects with positions on a 320 by 220 grid, so a sketch on squared paper turns into one easily.
