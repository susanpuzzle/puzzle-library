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
| Water | Flows, runs down gutters and levels out. Seeps through pebbles lying on a grating. |
| Plant feed | A liquid. Neat, it scorches the plant. Dropped into water it mixes into plant food. |
| Plant food | Waters and feeds at once. |
| Compost | Falls and piles. Feeds the plant. Harmless to the leaves. |
| Pebbles | Fall, pile, roll down slopes and sink through water. They flatten the plant, but they are also useful: they can fill a gap as a bridge, plug a hole, and they are the weight that tips a seesaw or pulls a pulley. |

## Things in the glasshouse

- **Levers with red knobs**: tap to tip the watering can, bottle, bucket or sack they hold.
- **Brass pins**: tap the ring to pull a pin out for good.
- **Wooden flaps** (with a red knob underneath): tap to open, tap again to shut if nothing is lying in the way.
- **Gratings and perforated gutters**: water and feed pass; pebbles and compost don't. This is the one everyday filter.
- **A pot full of pebbles**: water seeps through, but feed is soaked up and stays behind, and plant food comes out as plain water. Pebbles lying on a grating do the same. So pebbles near the plant cost you the bloom.
- **Seesaws**: a plank on a pivot. Pebbles piling on the high end tip it over, and everything on it then runs the other way. Water runs off too fast to tip it.
- **Pulleys**: a zinc bucket on a rope over two wheels. When the bucket is heavy enough (pebbles count three times as much as water) it sinks and lifts a sluice gate.
- **Gutters, spades and funnels**: carry things along; zinc trays and tanks hold water.
- **Drains** in the floor take away whatever goes down them.
- **Netting** is kept back for the insect levels.

## The first 25 levels

A new idea arrives about every three levels; in between, the puzzles get harder by logic rather than by new parts.

| No. | Name | What it teaches |
|---|---|---|
| 1 | First drink | Tipping a watering can; compost makes it flower |
| 2 | Down the gutters | Follow the gutters before you tip anything |
| 3 | Mind the gap | A trough fills before anything passes it |
| 4 | Pebbles away | Pins: send pebbles to the drain before opening the way to the plant |
| 5 | Clear the hopper | Four pins, and the order matters |
| 6 | Two pins | One pin opens a way to the drain, the other to the plant |
| 7 | On the grating | Gratings hold back pebbles but pass water |
| 8 | The perforated gutter | Water drops through, pebbles and compost roll on; one order only |
| 9 | Dam and release | A pin standing in a gutter holds things back |
| 10 | Feed, not neat | Liquid feed scorches unless mixed with water first |
| 11 | Feed through the grate | Gratings pass feed too, neat or mixed |
| 12 | Two trays | Feed waits in a tray for its water |
| 13 | Trapdoor | Wooden flaps open and shut |
| 14 | Mixing tray | Mix on a closed flap; the pebbles must come after the food |
| 15 | Potting bench | Feed and water meet in a funnel |
| 16 | Pebble bridge | The pebbles are needed: they fill a sunken tray so water can cross |
| 17 | The pebble pot | A pot of pebbles keeps feed back from water |
| 18 | Bridge and feed | Build the bridge, mix the feed, then let it go |
| 19 | Seesaw | Pebbles tip a seesaw so the water goes the right way |
| 20 | Before it tips | Water first: once the pebbles tip the seesaw, it all runs to the drain |
| 21 | Two seesaws | One seesaw tips another; pebbles fill the bin so food spills over |
| 22 | Pulley | Pebbles in the bucket lift the gate; feed the tank first |
| 23 | Rope and plank | Pulley and seesaw together; only one order earns three leaves |
| 24 | Feed in the tank | Four moves, one right order |
| 25 | The whole bench | Pebbles for a bridge, pebbles for the rope, feed for the tank |

## The plan for 40 levels

| Levels | New thing | Status |
|---|---|---|
| 1–3 | Watering cans, gutters, troughs, compost | Built |
| 4–6 | Brass pins and pebbles | Built |
| 7–9 | Gratings and perforated gutters | Built |
| 10–12 | Liquid feed, mixing into plant food | Built |
| 13–15 | Wooden flaps | Built |
| 16–18 | Useful pebbles (bridges), pebble pots that keep feed back | Built |
| 19–21 | Seesaws | Built |
| 22–25 | Pulleys | Built |
| 26–28 | Cogs: turn one wheel and a gate swings | Planned |
| 29–31 | Insects, with netting to keep them off | Planned |
| 32–34 | Taps and pipes; frost and a heat lamp | Planned |
| 35–40 | Finale levels mixing everything | Planned |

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
- Some vessels are decoys, best left alone; some pebbles are essential.
- Susan may sketch levels later. A level is a list of objects with positions on a 320 by 220 grid, so a sketch on squared paper turns into one easily.
