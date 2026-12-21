(function (root) {'use strict'; const L = root.Glasshouse.LEVELS;
// try-out helper: blow a machine level up by k about (ox, oy), keeping plate and pin thickness
const big = (lv, k, ox, oy) => {
  const X = x => Math.round(ox + (x - ox) * k), Y = y => Math.min(212, Math.round(oy + (y - oy) * k));
  for (const key of ['need', 'well', 'best', 'rich']) if (lv[key]) lv[key] = Math.round(lv[key] * k * k);
  if (lv.spine) lv.spine = X(lv.spine);
  for (const p of lv.pieces) {
    const t = p.type;
    if (t === 'plate') {
      if (p.h >= p.w) { const y0 = Y(p.y), y1 = Y(p.y + p.h), x0 = X(p.x); p.w = Math.max(p.w, X(p.x + p.w) - x0); p.x = x0; p.y = Math.max(0, y0 - 2); p.h = Math.min(212, y1 + 2) - p.y; }
      else { const x0 = X(p.x), x1 = X(p.x + p.w), y0 = Y(p.y); p.h = Math.max(p.h, Y(p.y + p.h) - y0); p.x = x0 - 2; p.w = x1 - x0 + 4; p.y = y0; }
    } else if (t === 'pin' && p.x2 !== undefined) {   // stretch a little past both ends so it still meets the walls
      p.x1 = X(p.x1); p.y1 = Y(p.y1); p.x2 = X(p.x2); p.y2 = Y(p.y2);
      const l = Math.hypot(p.x2 - p.x1, p.y2 - p.y1), ux = (p.x2 - p.x1) / l, uy = (p.y2 - p.y1) / l;
      p.x1 = Math.round(p.x1 - ux * 3); p.y1 = Math.round(p.y1 - uy * 3); p.x2 = Math.round(p.x2 + ux * 2); p.y2 = Math.round(p.y2 + uy * 2);
    }
    else if (t === 'pin') { if (p.vertical) { const y0 = Y(p.y), y1 = Y(p.y + p.len); p.x = X(p.x); p.y = y0 - 1; p.len = y1 - y0 + 2; } else { const x0 = X(p.x), x1 = X(p.x + p.len); p.x = x0 - 1; p.len = x1 - x0 + 2; p.y = Y(p.y); } }
    else if (t === 'fill' || t === 'chamber') { const x0 = X(p.x), x1 = X(p.x + p.w), y0 = Y(p.y), y1 = Y(p.y + p.h); Object.assign(p, { x: x0, w: x1 - x0, y: y0, h: y1 - y0 }); }
    else if (t === 'chute') { p.x1 = X(p.x1); p.y1 = Y(p.y1); p.x2 = X(p.x2); p.y2 = Y(p.y2); }
    else if (t === 'pipe') p.pts = p.pts.map(([x, y]) => [X(x), Y(y)]);
    else if (t === 'gauge') { p.x = X(p.x); p.y = Y(p.y); }
    else if (t === 'jar') { const x0 = X(p.x), x1 = X(p.x + p.w); p.x = x0; p.w = x1 - x0; }
    else if (t === 'drain') { const x0 = X(p.x), x1 = X(p.x + p.w); p.x = x0; p.w = Math.min(316 - x0, x1 - x0); }
    else if (t === 'pulley') { for (const o of [p.bucket, p.gate]) { const x0 = X(o.x), x1 = X(o.x + o.w); o.x = x0 - 1; o.w = x1 - x0 + 2; o.y = Y(o.y); } if (p.wheels) p.wheels = p.wheels.map(([x, y]) => [X(x), y]); p.need = Math.round(p.need * k * k); }
  }
  return lv;
};
L.push({ name: 'First batch', kind: 'machine', makes: 'FOOD', need: 300, well: 440, best: 520,
  tip: 'Pull the brass pins to make plant food. Neat feed must never reach the jar.',
  spine: 160,
  pieces: [
    { type: 'chamber', x: 34, y: 24, w: 80, h: 68, label: 'Water' },
    { type: 'chamber', x: 206, y: 24, w: 80, h: 68, label: 'Feed' },
    { type: 'chamber', x: 114, y: 104, w: 92, h: 72, label: 'Mixing' },
    { type: 'pipe', pts: [[160, 30], [128, 30], [128, 50], [116, 50]] },
    { type: 'pipe', pts: [[160, 40], [192, 40], [192, 60], [204, 60]] },
    { type: 'gauge', x: 70, y: 150, r: 10, kind: 'clock' },
    { type: 'gauge', x: 250, y: 150, r: 8 },
    // water tank, left
    { type: 'plate', x: 36, y: 50, w: 4, h: 42 }, { type: 'plate', x: 108, y: 50, w: 4, h: 42 },
    { type: 'fill', mat: 'WATER', x: 40, y: 76, w: 68, h: 12 },
    { type: 'pin', id: '1', x: 40, y: 90, len: 68 },
    { type: 'chute', x1: 34, y1: 98, x2: 120, y2: 120 },
    { type: 'plate', x: 22, y: 90, w: 14, h: 12 },
    // feed tank, right
    { type: 'plate', x: 208, y: 50, w: 4, h: 42 }, { type: 'plate', x: 280, y: 50, w: 4, h: 42 },
    { type: 'fill', mat: 'FEED', x: 212, y: 84, w: 68, h: 4 },
    { type: 'pin', id: '2', x: 212, y: 90, len: 68 },
    { type: 'chute', x1: 286, y1: 98, x2: 200, y2: 120 },
    { type: 'plate', x: 284, y: 90, w: 14, h: 12 },
    // the mixing chamber and its outlet
    { type: 'plate', x: 116, y: 124, w: 4, h: 52 }, { type: 'plate', x: 200, y: 124, w: 4, h: 52 },
    { type: 'plate', x: 116, y: 172, w: 30, h: 4 }, { type: 'plate', x: 174, y: 172, w: 30, h: 4 },
    { type: 'pin', id: '3', x: 146, y: 172, len: 28 },
    { type: 'jar', x: 136, y: 182, w: 48, h: 30 },
  ] });
L.push({ name: 'Your own plant food', tip: 'Your plant food is in the green bottle. Every drop counts.', need: 200, well: 400, feed: 420,
  pieces: [
    { type: 'shelf', x: 40, y: 44, w: 36 },
    { type: 'bottle', id: 's', x: 60, y: 44, dir: 1, mat: 'FOOD', amount: 0, carry: true },
    { type: 'pin', id: '1', holds: 's', x: 48, y: 36 },
    { type: 'gutter', x1: 40, y1: 84, x2: 208, y2: 108 },
    { type: 'pin', id: '3', x: 208, y: 108, len: 18, end: -1 },
    { type: 'gutter', x1: 226, y1: 110, x2: 304, y2: 120, cap: false },
    { type: 'fill', mat: 'STONE', x: 206, y: 100, w: 30, h: 8 },
    { type: 'pin', id: '2', x: 238, y: 96, len: 15, vertical: true, end: -1 },
    { type: 'post', x: 120, y: 98, w: 5, h: 114 },
    { type: 'funnel', x: 217, y: 116, top: 14, neck: 4, h: 14 },
    { type: 'plant', x: 217, y: 212 },
    { type: 'drain', x: 300, w: 14 },
    { type: 'table', x: 250, y: 170, w: 60 },
    { type: 'flowerpot', x: 268, y: 170, r: 8, h: 14 },
  ] });
L.push(big({ name: 'Feed the heap', kind: 'machine', makes: 'COMPOST', need: 80, well: 105, rich: 200,
  tip: 'Make compost. Neat feed burns compost to ash, but compost soaked in plant food is rich.',
  spine: 70,
  pieces: [
    { type: 'chamber', x: 146, y: 0, w: 60, h: 40, label: 'Water' },
    { type: 'chamber', x: 146, y: 40, w: 60, h: 16 },
    { type: 'chamber', x: 146, y: 54, w: 60, h: 44, label: 'Compost' },
    { type: 'pipe', pts: [[70, 30], [110, 30], [110, 120], [146, 120]] },
    { type: 'gauge', x: 260, y: 50, r: 9, kind: 'clock' },
    { type: 'gauge', x: 110, y: 150, r: 8 },
    { type: 'plate', x: 148, y: 14, w: 4, h: 86 },
    { type: 'plate', x: 200, y: 14, w: 4, h: 56 },
    { type: 'fill', mat: 'WATER', x: 152, y: 28, w: 48, h: 10 },
    { type: 'pin', id: '1', x: 152, y: 40, len: 48 },
    { type: 'fill', mat: 'FEED', x: 152, y: 48, w: 48, h: 6 },
    { type: 'pin', id: '2', x: 152, y: 56, len: 48 },
    { type: 'fill', mat: 'COMPOST', x: 152, y: 84, w: 48, h: 10 },
    { type: 'pin', id: '3', x: 152, y: 96, len: 48 },
    { type: 'pin', id: '4', x: 200, y: 70, len: 26, vertical: true },
    { type: 'plate', x: 200, y: 96, w: 4, h: 4 },
    { type: 'plate', x: 222, y: 60, w: 4, h: 152 },
    { type: 'chute', x1: 204, y1: 98, x2: 222, y2: 104 },
    { type: 'drain', x: 204, w: 18 },
    { type: 'jar', x: 148, y: 182, w: 56, h: 30 },
  ] }, 1.45, 176, 14));
L.push({ name: 'Your own compost', tip: 'Water drops through the holes in the gutter. Pebbles and compost roll on.', need: 260, well: 420, feed: 200,
  pieces: [
    { type: 'shelf', x: 14, y: 60, w: 50 },
    { type: 'tray', x: 30, y: 38, w: 60, h: 22, hole: [40, 8] },
    { type: 'fill', mat: 'WATER', x: 32, y: 38, w: 56, h: 13 },
    { type: 'fill', mat: 'STONE', x: 32, y: 51, w: 56, h: 5 },
    { type: 'pin', id: '1', x: 70, y: 58, len: 8 },
    { type: 'gutter', x1: 36, y1: 80, x2: 178, y2: 104, sieve: [158, 176] },
    { type: 'pin', id: '2', x: 178, y: 104, len: 14 },
    { type: 'gutter', x1: 192, y1: 106, x2: 300, y2: 122, cap: false },
    { type: 'post', x: 110, y: 94, w: 5, h: 118 },
    { type: 'post', x: 240, y: 116, w: 5, h: 96 },
    { type: 'drain', x: 298, w: 16 },
    { type: 'shelf', x: 100, y: 40, w: 54 },
    { type: 'sack', id: 's', x: 120, y: 40, dir: -1, mat: 'COMPOST', amount: 0, carry: true },
    { type: 'pin', id: '3', holds: 's', x: 140, y: 32 },
    { type: 'plant', x: 174, y: 212 },
  ] });
L.push({ name: 'The mixing still', kind: 'machine', makes: 'FOOD', need: 380, well: 520, best: 620,
  tip: 'Plant food again. Keep the grit out of the jar.',
  spine: 148,
  pieces: [
    { type: 'chamber', x: 18, y: 14, w: 64, h: 68, label: 'Water' },
    { type: 'chamber', x: 234, y: 44, w: 64, h: 78, label: 'Feed & grit' },
    { type: 'chamber', x: 98, y: 92, w: 100, h: 82, label: 'Mixing' },
    { type: 'pipe', pts: [[148, 34], [100, 34], [100, 60], [84, 60]] },
    { type: 'pipe', pts: [[148, 26], [266, 26], [266, 40]] },
    { type: 'gauge', x: 214, y: 60, r: 8 },
    { type: 'gauge', x: 120, y: 60, r: 6 },
    { type: 'gauge', x: 236, y: 172, r: 9, kind: 'clock' },
    // water tank, top left
    { type: 'plate', x: 16, y: 40, w: 4, h: 42 }, { type: 'plate', x: 80, y: 40, w: 4, h: 42 },
    { type: 'fill', mat: 'WATER', x: 20, y: 72, w: 60, h: 8 },
    { type: 'pin', id: '1', x: 20, y: 80, len: 60 },
    { type: 'chute', x1: 18, y1: 92, x2: 104, y2: 118 },
    { type: 'plate', x: 2, y: 84, w: 16, h: 12 },
    // feed tank, right: grit at the bottom, feed above; a door in its side and a floor pin
    { type: 'plate', x: 232, y: 70, w: 4, h: 34 }, { type: 'plate', x: 232, y: 116, w: 4, h: 6 },
    { type: 'pin', id: '2', x: 232, y: 104, len: 12, vertical: true, end: -1 },
    { type: 'plate', x: 296, y: 70, w: 4, h: 52 },
    { type: 'fill', mat: 'STONE', x: 236, y: 116, w: 60, h: 4 },
    { type: 'fill', mat: 'FEED', x: 236, y: 110, w: 60, h: 6 },
    { type: 'pin', id: '3', x: 236, y: 120, len: 60 },
    { type: 'chute', x1: 298, y1: 126, x2: 192, y2: 142 },
    // the mixing chamber and its outlet to the jar
    { type: 'plate', x: 96, y: 122, w: 4, h: 54 }, { type: 'plate', x: 196, y: 146, w: 4, h: 30 },
    { type: 'plate', x: 96, y: 172, w: 42, h: 4 }, { type: 'plate', x: 162, y: 172, w: 38, h: 4 },
    { type: 'pin', id: '4', x: 138, y: 172, len: 24 },
    { type: 'jar', x: 128, y: 182, w: 44, h: 30 },
  ] });
L.push({ name: 'Under the grating', tip: 'A grating holds pebbles back, but plant food that soaks through pebbles is only water after.', need: 300, well: 700, feed: 495,
  pieces: [
    { type: 'shelf', x: 30, y: 60, w: 36 },
    { type: 'bottle', id: 's', x: 46, y: 60, dir: 1, mat: 'FOOD', amount: 0, carry: true },
    { type: 'pin', id: '1', holds: 's', x: 36, y: 52 },
    { type: 'gutter', x1: 50, y1: 88, x2: 182, y2: 108, cap: false },
    { type: 'post', x: 110, y: 98, w: 5, h: 114 },
    // the tank: pebbles on the left, water on the right, one pin under both
    { type: 'wall', x: 170, y: 56, w: 4, h: 46 },
    { type: 'wall', x: 199, y: 56, w: 3, h: 46 },
    { type: 'wall', x: 228, y: 56, w: 4, h: 46 },
    { type: 'fill', mat: 'STONE', x: 174, y: 86, w: 25, h: 14 },
    { type: 'fill', mat: 'WATER', x: 202, y: 76, w: 26, h: 24 },
    { type: 'pin', id: '2', x: 174, y: 100, len: 54 },
    // the grating over the plant
    { type: 'tray', x: 168, y: 114, w: 64, h: 12, hole: [2, 60] },
    { type: 'grate', x: 170, y: 124, w: 60 },
    { type: 'funnel', x: 200, y: 130, top: 34, neck: 5, h: 12 },
    { type: 'plant', x: 200, y: 212 },
  ] });
L.push(big({ name: 'Leaf mould', kind: 'machine', makes: 'COMPOST', need: 95, well: 118, rich: 200,
  tip: 'Rich compost, please. No grit.',
  spine: 230,
  pieces: [
    { type: 'chamber', x: 104, y: 14, w: 56, h: 50, label: 'Leaf mould' },
    { type: 'chamber', x: 160, y: 14, w: 54, h: 50, label: 'Plant food' },
    { type: 'chamber', x: 104, y: 62, w: 58, h: 40, label: 'Grit' },
    { type: 'pipe', pts: [[230, 20], [260, 20], [260, 150], [240, 150]] },
    { type: 'gauge', x: 280, y: 60, r: 9, kind: 'clock' },
    { type: 'gauge', x: 60, y: 120, r: 8 },
    // top row: leaf mould on the left, feed on the right, with a pin between them
    { type: 'plate', x: 106, y: 24, w: 4, h: 78 },
    { type: 'plate', x: 210, y: 24, w: 4, h: 40 },
    { type: 'fill', mat: 'COMPOST', x: 110, y: 46, w: 50, h: 12 },
    { type: 'pin', id: '1', x: 110, y: 60, len: 50 },
    { type: 'pin', id: '2', x: 160, y: 30, len: 30, vertical: true, end: -1 },
    { type: 'fill', mat: 'FOOD', x: 162, y: 50, w: 48, h: 10 },
    { type: 'plate', x: 162, y: 60, w: 52, h: 4 },
    // the grit chamber: a sloping pin floor, and a door into the waste shaft
    { type: 'fill', mat: 'STONE', x: 110, y: 76, w: 50, h: 8 },
    { type: 'pin', id: '3', x1: 110, y1: 86, x2: 159, y2: 100 },
    { type: 'pin', id: '4', x: 160, y: 66, len: 34, vertical: true, end: -1 },
    { type: 'plate', x: 160, y: 102, w: 4, h: 110 },
    { type: 'plate', x: 210, y: 64, w: 4, h: 148 },
    { type: 'drain', x: 164, w: 46 },
    // the shaft down to the jar
    { type: 'plate', x: 106, y: 102, w: 4, h: 74 },
    { type: 'jar', x: 110, y: 182, w: 48, h: 30 },
  ] }, 1.45, 160, 20));
L.push({ name: 'The pebble pot', tip: 'Water seeps through a pot of pebbles. Compost and plant food stay behind in it.', need: 180, well: 290, feed: 224,
  pieces: [
    { type: 'shelf', x: 14, y: 62, w: 34 },
    { type: 'tray', x: 26, y: 40, w: 52, h: 22, hole: [22, 8] },
    { type: 'fill', mat: 'WATER', x: 28, y: 42, w: 48, h: 12 },
    { type: 'fill', mat: 'STONE', x: 28, y: 56, w: 48, h: 3 },
    { type: 'pin', id: '1', x: 48, y: 60, len: 8 },
    { type: 'gutter', x1: 30, y1: 72, x2: 152, y2: 86, cap: false },
    { type: 'pin', id: '2', x: 152, y: 86, len: 16 },
    { type: 'gutter', x1: 168, y1: 88, x2: 184, y2: 91, cap: false },
    { type: 'pin', id: '3', x: 184, y: 91, len: 12 },
    { type: 'gutter', x1: 196, y1: 93, x2: 292, y2: 106, cap: false },
    { type: 'drain', x: 288, w: 26 },
    { type: 'post', x: 90, y: 80, w: 5, h: 132 },
    { type: 'post', x: 250, y: 102, w: 5, h: 110 },
    { type: 'funnel', x: 160, y: 96, top: 14, neck: 5, h: 10 },
    { type: 'flowerpot', x: 160, y: 134, r: 10, h: 24, fill: 'STONE', fillH: 11 },
    { type: 'shelf', x: 196, y: 50, w: 44 },
    { type: 'sack', id: 's', x: 206, y: 50, dir: -1, mat: 'COMPOST', amount: 0, carry: true },
    { type: 'pin', id: '4', holds: 's', x: 228, y: 42 },
    { type: 'plant', x: 174, y: 212 },
  ] });
L.push({ name: 'The tower', kind: 'machine', makes: 'FOOD', need: 400, well: 520, best: 590,
  tip: 'Plant food. Grit soaks up feed and spoils the jar.',
  spine: 250,
  pieces: [
    { type: 'chamber', x: 116, y: 4, w: 88, h: 46, label: 'Feed' },
    { type: 'chamber', x: 116, y: 50, w: 88, h: 42, label: 'Grit' },
    { type: 'chamber', x: 116, y: 92, w: 88, h: 84, label: 'Water' },
    { type: 'pipe', pts: [[250, 30], [216, 30], [216, 60], [206, 60]] },
    { type: 'pipe', pts: [[250, 120], [222, 120], [222, 150], [206, 150]] },
    { type: 'gauge', x: 60, y: 60, r: 11, kind: 'clock' },
    { type: 'gauge', x: 70, y: 140, r: 9 },
    { type: 'plate', x: 118, y: 22, w: 4, h: 154 },
    { type: 'plate', x: 198, y: 22, w: 4, h: 48 },
    { type: 'fill', mat: 'FEED', x: 122, y: 40, w: 76, h: 4 },
    { type: 'pin', id: '1', x: 122, y: 46, len: 76 },
    { type: 'fill', mat: 'STONE', x: 122, y: 62, w: 76, h: 10 },
    { type: 'pin', id: '2', x1: 122, y1: 78, x2: 197, y2: 90 },
    { type: 'pin', id: '3', x: 198, y: 70, len: 22, vertical: true, end: -1 },
    { type: 'chute', x1: 202, y1: 94, x2: 272, y2: 112 },
    { type: 'plate', x: 198, y: 92, w: 4, h: 84 },
    { type: 'drain', x: 266, w: 30 },
    { type: 'fill', mat: 'WATER', x: 122, y: 150, w: 76, h: 10 },
    { type: 'plate', x: 118, y: 172, w: 28, h: 4 }, { type: 'plate', x: 174, y: 172, w: 28, h: 4 },
    { type: 'pin', id: '4', x: 146, y: 172, len: 28 },
    { type: 'jar', x: 136, y: 182, w: 48, h: 30 },
  ] });
L.push({ name: 'The grit box', tip: 'Water and plant food both go through the box above the plant.', need: 250, well: 700, feed: 495,
  pieces: [
    { type: 'shelf', x: 10, y: 22, w: 40 },
    { type: 'can', id: 'c', x: 28, y: 22, dir: 1, mat: 'WATER', amount: 340 },
    { type: 'pin', id: '4', holds: 'c', x: 16, y: 14 },
    { type: 'shelf', x: 84, y: 20, w: 34 },
    { type: 'bottle', id: 's', x: 100, y: 20, dir: 1, mat: 'FOOD', amount: 0, carry: true },
    { type: 'pin', id: '1', holds: 's', x: 90, y: 12 },
    { type: 'gutter', x1: 20, y1: 52, x2: 192, y2: 70, cap: false },
    { type: 'post', x: 90, y: 62, w: 5, h: 150 },
    // the grit box: a sloping pin floor, and a door in its right side
    { type: 'wall', x: 176, y: 78, w: 4, h: 56 },
    { type: 'wall', x: 238, y: 78, w: 4, h: 36 },
    { type: 'fill', mat: 'STONE', x: 180, y: 106, w: 58, h: 13 },
    { type: 'pin', id: '3', x1: 180, y1: 120, x2: 237, y2: 132 },
    { type: 'pin', id: '2', x: 238, y: 114, len: 20, vertical: true, end: -1 },
    { type: 'chute', x1: 242, y1: 138, x2: 304, y2: 152 },
    { type: 'drain', x: 298, w: 16 },
    { type: 'funnel', x: 209, y: 142, top: 26, neck: 6, h: 14 },
    { type: 'plant', x: 209, y: 212 },
  ] });
})(typeof window !== 'undefined' ? window : globalThis);
