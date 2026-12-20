/* Glasshouse levels. Load after engine.js.
   The world is 320 cells wide and 220 tall; one cell is 4 pixels. x runs left to right, y top to bottom.
   The stone floor starts at y 212.

   Pieces
     shelf {x, y, w}                 an oak shelf on iron brackets
     table {x, y, w}                 a potting table standing on the floor
     tray {x, y, w, h, hole}         a zinc watering tray; hole: [offset, width] in its bottom
     gutter {x1, y1, x2, y2, cap, sieve}  a copper gutter; liquids run off its low end. cap: false leaves off
                                     the end stop; sieve: [x0, x1] is a perforated stretch that lets liquids through
     funnel {x, y, top, neck, h}     a copper funnel; top and neck are half-widths
     post {x, y, w, h}               a cast-iron column
     wall {x, y, w, h}               a brick pier
     stake {x1, y1, x2, y2}          a bamboo cane, a thin slope
     spade {x1, y1, x2, y2, blade}   a spade lying as a ramp, handle from 1 to 2, blade beyond
     fork {x, y, w}                  a garden fork laid across a gap: water through, pebbles not
     netting {x, y, w, h}            garden netting: water through, pebbles and compost not
     flowerpot {x, y, r, h}          an empty pot standing at (x, y); it drips from its hole
     drain {x, w}                    a grating in the floor; whatever falls in is gone
     fill {mat, x, y, w, h}          loose WATER, FEED, STONE or COMPOST filling empty cells
     plant {x, y, r, h}              the plant in its pot, standing at (x, y)
   Things you use
     pin {id, x, y, len, vertical}   a brass pin across a gap, pulled out for good
     pin {id, holds, x, y}           a lever with a red knob holding a vessel; tapping it tips the vessel
                                     (side -1/1 = which way it leans; default away from the vessel)
     flap {id, x, y, w, hinge}       a hinged shelf flap; opens and closes
     can / jug / bottle / bucket / sack {id, x, y, dir, mat, amount}
                                     a vessel standing at (x, y) that pours towards dir (1 right, -1 left)
   need = water the plant must take in; well = water for the second leaf; feed = plant food for the bloom */
(function (root) {
'use strict';
const L = root.Glasshouse.LEVELS;

L.push({ name: 'First drink', tip: 'Tap the red-knobbed lever to tip the watering can.', need: 300, well: 600, feed: 40,
  pieces: [
    { type: 'shelf', x: 14, y: 62, w: 80 },
    { type: 'can', id: 'c', x: 44, y: 62, dir: 1, mat: 'WATER', amount: 900 },
    { type: 'pin', id: '1', holds: 'c', x: 30, y: 54 },
    { type: 'gutter', x1: 62, y1: 96, x2: 222, y2: 116 },
    { type: 'post', x: 100, y: 100, w: 5, h: 112 },
    { type: 'table', x: 170, y: 160, w: 120 },
    { type: 'plant', x: 226, y: 160 },
    { type: 'shelf', x: 236, y: 46, w: 70 },
    { type: 'sack', id: 's', x: 248, y: 46, dir: -1, mat: 'COMPOST', amount: 160 },
    { type: 'pin', id: '2', holds: 's', x: 268, y: 38 },
    { type: 'flowerpot', x: 196, y: 160, r: 8, h: 14 },
    { type: 'flowerpot', x: 268, y: 160, r: 7, h: 12 },
  ] });

L.push({ name: 'Pebbles away', tip: 'The gutter runs to the drain. The brass pin fills a gap above the plant.', need: 300, well: 600, feed: 40,
  pieces: [
    { type: 'shelf', x: 8, y: 44, w: 40 },
    { type: 'bucket', id: 'k', x: 30, y: 44, dir: 1, mat: 'STONE', amount: 150 },
    { type: 'pin', id: '1', holds: 'k', x: 16, y: 36 },
    { type: 'shelf', x: 84, y: 34, w: 56 },
    { type: 'can', id: 'c', x: 100, y: 34, dir: 1, mat: 'WATER', amount: 900 },
    { type: 'pin', id: '2', holds: 'c', x: 90, y: 26 },
    { type: 'gutter', x1: 40, y1: 84, x2: 208, y2: 108 },
    { type: 'pin', id: '3', x: 208, y: 108, len: 18 },
    { type: 'gutter', x1: 226, y1: 110, x2: 304, y2: 120, cap: false },
    { type: 'post', x: 120, y: 98, w: 5, h: 114 },
    { type: 'funnel', x: 217, y: 116, top: 14, neck: 4, h: 14 },
    { type: 'plant', x: 217, y: 212 },
    { type: 'drain', x: 300, w: 14 },
    { type: 'shelf', x: 200, y: 52, w: 66 },
    { type: 'sack', id: 's', x: 216, y: 52, dir: -1, mat: 'COMPOST', amount: 160 },
    { type: 'pin', id: '4', holds: 's', x: 240, y: 44 },
  ] });
L.push({ name: 'Through the netting', tip: 'Netting lets water through but stops pebbles. Read the labels.', need: 300, well: 520, feed: 40,
  pieces: [
    { type: 'wall', x: 28, y: 70, w: 8, h: 142 },
    { type: 'tray', x: 36, y: 48, w: 72, h: 22, hole: [30, 8] },
    { type: 'fill', mat: 'WATER', x: 38, y: 48, w: 68, h: 12 },
    { type: 'fill', mat: 'STONE', x: 38, y: 64, w: 68, h: 4 },
    { type: 'pin', id: '1', x: 64, y: 68, len: 12 },
    { type: 'tray', x: 44, y: 84, w: 56, h: 10, hole: [2, 52] },
    { type: 'netting', x: 46, y: 92, w: 52, h: 2 },
    { type: 'funnel', x: 72, y: 96, top: 22, neck: 4, h: 18 },
    { type: 'gutter', x1: 296, y1: 94, x2: 86, y2: 120 },
    { type: 'post', x: 200, y: 106, w: 5, h: 106 },
    { type: 'shelf', x: 196, y: 38, w: 66 },
    { type: 'bucket', id: 'k', x: 214, y: 38, dir: -1, mat: 'STONE', amount: 140 },
    { type: 'pin', id: '2', holds: 'k', x: 234, y: 30 },
    { type: 'shelf', x: 262, y: 60, w: 44 },
    { type: 'sack', id: 's', x: 280, y: 60, dir: -1, mat: 'COMPOST', amount: 160 },
    { type: 'pin', id: '3', holds: 's', x: 298, y: 52 },
    { type: 'plant', x: 72, y: 212 },
  ] });
L.push({ name: 'Feed, not neat', tip: 'Neat plant feed scorches. Mixed into water it becomes plant food.', need: 300, well: 480, feed: 120,
  pieces: [
    { type: 'shelf', x: 120, y: 36, w: 60 },
    { type: 'bottle', id: 'b', x: 160, y: 36, dir: 1, mat: 'FEED', amount: 150 },
    { type: 'pin', id: '1', holds: 'b', x: 134, y: 28 },
    { type: 'wall', x: 214, y: 92, w: 8, h: 120 },
    { type: 'tray', x: 152, y: 70, w: 76, h: 22, hole: [36, 6] },
    { type: 'fill', mat: 'WATER', x: 154, y: 72, w: 72, h: 18 },
    { type: 'pin', id: '2', x: 186, y: 90, len: 10 },
    { type: 'funnel', x: 191, y: 112, top: 16, neck: 4, h: 14 },
    { type: 'plant', x: 191, y: 212 },
    { type: 'shelf', x: 10, y: 52, w: 40 },
    { type: 'bottle', id: 'f', x: 26, y: 52, dir: 1, mat: 'FEED', amount: 120 },
    { type: 'pin', id: '3', holds: 'f', x: 14, y: 44 },
    { type: 'gutter', x1: 48, y1: 92, x2: 178, y2: 108 },
    { type: 'post', x: 90, y: 100, w: 5, h: 112 },
    { type: 'table', x: 236, y: 168, w: 70 },
    { type: 'flowerpot', x: 256, y: 168, r: 9, h: 16 },
    { type: 'flowerpot', x: 286, y: 168, r: 8, h: 14 },
  ] });
L.push({ name: 'The hanging pot', tip: 'An empty flowerpot keeps pebbles in and lets water drip through.', need: 300, well: 480, feed: 90,
  pieces: [
    { type: 'shelf', x: 10, y: 40, w: 56 },
    { type: 'can', id: 'c', x: 48, y: 40, dir: 1, mat: 'WATER', amount: 620 },
    { type: 'pin', id: '1', holds: 'c', x: 24, y: 32 },
    { type: 'shelf', x: 226, y: 40, w: 70 },
    { type: 'bottle', id: 'b', x: 242, y: 40, dir: -1, mat: 'FEED', amount: 140 },
    { type: 'pin', id: '2', holds: 'b', x: 262, y: 32 },
    { type: 'wall', x: 96, y: 92, w: 8, h: 120 },
    { type: 'wall', x: 210, y: 92, w: 8, h: 120 },
    { type: 'tray', x: 92, y: 70, w: 130, h: 22, hole: [60, 8] },
    { type: 'fill', mat: 'STONE', x: 131, y: 86, w: 50, h: 4 },
    { type: 'pin', id: '3', x: 150, y: 90, len: 12 },
    { type: 'flowerpot', x: 156, y: 128, r: 13, h: 22 },
    { type: 'plant', x: 156, y: 212 },
  ] });
L.push({ name: 'Trapdoor', tip: 'A wooden flap opens when you tap it, and shuts again when you tap it again.', need: 220, well: 380, feed: 40,
  pieces: [
    { type: 'funnel', x: 150, y: 70, top: 36, neck: 7, h: 38 },
    { type: 'fill', mat: 'WATER', x: 142, y: 96, w: 16, h: 12 },
    { type: 'fill', mat: 'WATER', x: 132, y: 84, w: 36, h: 12 },
    { type: 'flap', id: 'A', x: 142, y: 108, w: 17, hinge: 'left' },
    { type: 'post', x: 108, y: 72, w: 5, h: 140 },
    { type: 'post', x: 188, y: 72, w: 5, h: 140 },
    { type: 'shelf', x: 30, y: 40, w: 66 },
    { type: 'can', id: 'c', x: 74, y: 40, dir: 1, mat: 'WATER', amount: 260 },
    { type: 'pin', id: '1', holds: 'c', x: 50, y: 32 },
    { type: 'shelf', x: 190, y: 44, w: 64 },
    { type: 'bucket', id: 'k', x: 198, y: 44, dir: -1, mat: 'STONE', amount: 120 },
    { type: 'pin', id: '2', holds: 'k', x: 218, y: 36 },
    { type: 'shelf', x: 184, y: 24, w: 80 },
    { type: 'sack', id: 's', x: 196, y: 24, dir: -1, mat: 'COMPOST', amount: 140 },
    { type: 'pin', id: '3', holds: 's', x: 218, y: 16 },
    { type: 'plant', x: 150, y: 212 },
  ] });
L.push({ name: 'Mixing tray', tip: 'Mix the feed into water before it reaches the plant. A garden fork stops pebbles.', need: 200, well: 380, feed: 100,
  pieces: [
    { type: 'wall', x: 104, y: 90, w: 8, h: 122 },
    { type: 'wall', x: 202, y: 90, w: 8, h: 122 },
    { type: 'tray', x: 100, y: 66, w: 114, h: 24, hole: [50, 14] },
    { type: 'flap', id: 'A', x: 150, y: 88, w: 14, hinge: 'right' },
    { type: 'fork', x: 134, y: 112, w: 46 },
    { type: 'funnel', x: 157, y: 113, top: 23, neck: 5, h: 16 },
    { type: 'plant', x: 157, y: 212 },
    { type: 'shelf', x: 20, y: 36, w: 74 },
    { type: 'bottle', id: 'b', x: 84, y: 36, dir: 1, mat: 'FEED', amount: 170 },
    { type: 'pin', id: '1', holds: 'b', x: 64, y: 28 },
    { type: 'shelf', x: 220, y: 46, w: 80 },
    { type: 'bucket', id: 'k', x: 228, y: 46, dir: -1, mat: 'STONE', amount: 120 },
    { type: 'pin', id: '2', holds: 'k', x: 248, y: 38 },
    { type: 'shelf', x: 230, y: 22, w: 70 },
    { type: 'can', id: 'c', x: 258, y: 22, dir: -1, mat: 'WATER', amount: 300 },
    { type: 'pin', id: '3', holds: 'c', x: 284, y: 14, side: 1 },
  ] });
L.push({ name: 'Clear the hopper', tip: 'Pebbles first, and the right way. Flaps can be shut again.', need: 260, well: 460, feed: 40,
  pieces: [
    { type: 'funnel', x: 70, y: 52, top: 30, neck: 7, h: 30 },
    { type: 'fill', mat: 'STONE', x: 60, y: 72, w: 20, h: 8 },
    { type: 'flap', id: 'A', x: 62, y: 82, w: 17, hinge: 'left' },
    { type: 'post', x: 36, y: 60, w: 5, h: 152 },
    { type: 'spade', x1: 50, y1: 96, x2: 170, y2: 112, blade: 14 },
    { type: 'flap', id: 'B', x: 183, y: 115, w: 25, hinge: 'right' },
    { type: 'gutter', x1: 208, y1: 117, x2: 300, y2: 130, cap: false },
    { type: 'post', x: 252, y: 126, w: 5, h: 86 },
    { type: 'funnel', x: 197, y: 120, top: 16, neck: 5, h: 12 },
    { type: 'plant', x: 197, y: 212 },
    { type: 'drain', x: 298, w: 16 },
    { type: 'shelf', x: 100, y: 30, w: 70 },
    { type: 'can', id: 'c', x: 140, y: 30, dir: -1, mat: 'WATER', amount: 700 },
    { type: 'pin', id: '1', holds: 'c', x: 160, y: 22 },
    { type: 'shelf', x: 4, y: 32, w: 40 },
    { type: 'sack', id: 's', x: 22, y: 32, dir: 1, mat: 'COMPOST', amount: 140 },
    { type: 'pin', id: '2', holds: 's', x: 38, y: 24, side: 1 },
  ] });
L.push({ name: 'Potting bench', tip: 'Feed and water meet in the funnel. Keep the pebbles away from the plant.', need: 220, well: 400, feed: 100,
  pieces: [
    { type: 'shelf', x: 16, y: 44, w: 58 },
    { type: 'tray', x: 30, y: 22, w: 84, h: 22, hole: [52, 8] },
    { type: 'fill', mat: 'WATER', x: 32, y: 22, w: 80, h: 12 },
    { type: 'fill', mat: 'STONE', x: 32, y: 34, w: 80, h: 3 },
    { type: 'pin', id: '1', x: 82, y: 42, len: 12 },
    { type: 'post', x: 22, y: 47, w: 5, h: 165 },
    { type: 'tray', x: 64, y: 66, w: 56, h: 10, hole: [2, 52] },
    { type: 'fork', x: 66, y: 74, w: 52 },
    { type: 'funnel', x: 92, y: 76, top: 26, neck: 7, h: 30 },
    { type: 'flap', id: 'A', x: 84, y: 106, w: 17, hinge: 'left' },
    { type: 'shelf', x: 134, y: 40, w: 60 },
    { type: 'bottle', id: 'b', x: 141, y: 40, dir: -1, mat: 'FEED', amount: 130 },
    { type: 'pin', id: '2', holds: 'b', x: 162, y: 32 },
    { type: 'shelf', x: 262, y: 60, w: 48 },
    { type: 'bucket', id: 'k', x: 276, y: 60, dir: -1, mat: 'STONE', amount: 120 },
    { type: 'pin', id: '3', holds: 'k', x: 296, y: 52 },
    { type: 'gutter', x1: 270, y1: 96, x2: 226, y2: 104 },
    { type: 'flap', id: 'B', x: 204, y: 104, w: 22, hinge: 'right' },
    { type: 'gutter', x1: 204, y1: 106, x2: 112, y2: 122, cap: false },
    { type: 'post', x: 236, y: 102, w: 5, h: 110 },
    { type: 'plant', x: 92, y: 212 },
  ] });
L.push({ name: 'The whole glasshouse', tip: 'Everything you have learned. The perforated gutter lets water through and carries pebbles on.', need: 260, well: 460, feed: 120,
  pieces: [
    { type: 'shelf', x: 6, y: 54, w: 30 },
    { type: 'tray', x: 14, y: 30, w: 66, h: 22, hole: [26, 16] },
    { type: 'fill', mat: 'WATER', x: 16, y: 30, w: 62, h: 10 },
    { type: 'fill', mat: 'STONE', x: 16, y: 40, w: 62, h: 4 },
    { type: 'flap', id: 'A', x: 40, y: 50, w: 16, hinge: 'left' },
    { type: 'post', x: 18, y: 57, w: 5, h: 155 },
    { type: 'gutter', x1: 32, y1: 78, x2: 300, y2: 112, sieve: [146, 176] },
    { type: 'post', x: 110, y: 90, w: 5, h: 122 },
    { type: 'funnel', x: 161, y: 102, top: 19, neck: 6, h: 22 },
    { type: 'flap', id: 'B', x: 154, y: 124, w: 15, hinge: 'right' },
    { type: 'plant', x: 161, y: 212 },
    { type: 'drain', x: 298, w: 16 },
    { type: 'shelf', x: 104, y: 30, w: 50 },
    { type: 'can', id: 'c', x: 140, y: 30, dir: -1, mat: 'WATER', amount: 300 },
    { type: 'pin', id: '1', holds: 'c', x: 148, y: 22, side: 1 },
    { type: 'shelf', x: 170, y: 40, w: 60 },
    { type: 'bottle', id: 'b', x: 180, y: 40, dir: -1, mat: 'FEED', amount: 150 },
    { type: 'pin', id: '2', holds: 'b', x: 200, y: 32 },
    { type: 'shelf', x: 190, y: 128, w: 44 },
    { type: 'sack', id: 's', x: 198, y: 128, dir: -1, mat: 'COMPOST', amount: 120 },
    { type: 'pin', id: '3', holds: 's', x: 218, y: 120 },
  ] });
})(typeof window !== 'undefined' ? window : globalThis);
