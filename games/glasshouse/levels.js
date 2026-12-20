/* Glasshouse levels. Load after engine.js.
   The world is 320 cells wide and 220 tall; one cell is 4 pixels. x runs left to right, y top to bottom.
   The stone floor starts at y 212.

   Pieces
     shelf {x, y, w}                 an oak shelf on iron brackets
     table {x, y, w}                 a potting table standing on the floor
     tray {x, y, w, h, hole}         a zinc watering tray; hole: [offset, width] in its bottom
     gutter {x1, y1, x2, y2}         a copper gutter; liquids run off its low end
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
     pin {id, holds, x, y}           a brass peg holding a vessel; pulling it tips the vessel
     flap {id, x, y, w, hinge}       a hinged shelf flap; opens and closes
     can / jug / bottle / bucket / sack {id, x, y, dir, mat, amount}
                                     a vessel standing at (x, y) that pours towards dir (1 right, -1 left)
   need = water the plant must take in; well = water for the second leaf; feed = plant food for the bloom */
(function (root) {
'use strict';
const L = root.Glasshouse.LEVELS;

L.push({ name: 'First drink', tip: 'Tap the brass peg by the watering can to tip it.', need: 300, well: 600, feed: 40,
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

L.push({ name: 'Feed, not neat', tip: 'Neat feed scorches. Mixed into water, it becomes plant food.', need: 300, well: 500, feed: 120,
  pieces: [
    { type: 'shelf', x: 20, y: 40, w: 66 },
    { type: 'bottle', id: 'b', x: 60, y: 40, dir: 1, mat: 'FEED', amount: 220 },
    { type: 'pin', id: '1', holds: 'b', x: 46, y: 33 },
    { type: 'tray', x: 60, y: 84, w: 70, h: 18, hole: [32, 6] },
    { type: 'fill', mat: 'WATER', x: 62, y: 86, w: 66, h: 14 },
    { type: 'pin', id: '2', x: 92, y: 100, len: 6 },
    { type: 'netting', x: 70, y: 128, w: 60, h: 1 },
    { type: 'post', x: 64, y: 102, w: 5, h: 110 },
    { type: 'post', x: 132, y: 102, w: 5, h: 110 },
    { type: 'shelf', x: 150, y: 70, w: 70 },
    { type: 'bucket', id: 'k', x: 170, y: 70, dir: -1, mat: 'STONE', amount: 160 },
    { type: 'pin', id: '3', holds: 'k', x: 186, y: 62 },
    { type: 'stake', x1: 150, y1: 110, x2: 130, y2: 122 },
    { type: 'spade', x1: 250, y1: 200, x2: 210, y2: 160, blade: 14 },
    { type: 'fork', x: 230, y: 120, w: 40 },
    { type: 'plant', x: 100, y: 212 },
    { type: 'drain', x: 290, w: 16 },
  ] });
})(typeof window !== 'undefined' ? window : globalThis);
