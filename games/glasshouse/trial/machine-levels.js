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
L.push({ name: 'The mixing still', kind: 'machine', makes: 'FOOD', need: 380, well: 520, best: 620,
  tip: 'Make plant food for the next glasshouse. Grit has sunk to the bottom of the feed tank.',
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
L.push({ name: 'Your own plant food', tip: 'Pour the plant food you made into the tank. The pulley, the seesaw and the grating all matter.', need: 240, well: 480, feed: 200,
  pieces: [
    { type: 'seesaw', id: 'S', x: 150, y: 110, len: 40, tilt: -1, need: 24 },
    { type: 'pulley', id: 'P', bucket: { x: 96, y: 150, w: 28, h: 14 }, gate: { x: 238, y: 56, w: 3, h: 22 }, need: 180, drop: 14 },
    { type: 'wall', x: 238, y: 78, w: 52, h: 2 },
    { type: 'wall', x: 288, y: 52, w: 2, h: 26 },
    { type: 'shelf', x: 282, y: 42, w: 34 },
    { type: 'bottle', id: 's', x: 290, y: 42, dir: -1, mat: 'FOOD', amount: 0, carry: true },
    { type: 'pin', id: '4', holds: 's', x: 308, y: 34, side: 1 },
    { type: 'gutter', x1: 236, y1: 84, x2: 214, y2: 114, cap: false },
    { type: 'tray', x: 176, y: 128, w: 44, h: 10, hole: [2, 40] },
    { type: 'grate', x: 178, y: 136, w: 40 },
    { type: 'funnel', x: 198, y: 140, top: 20, neck: 5, h: 12 },
    { type: 'plant', x: 198, y: 212 },
    { type: 'shelf', x: 138, y: 56, w: 26 },
    { type: 'bucket', id: 'k', x: 145, y: 56, dir: -1, mat: 'STONE', amount: 70 },
    { type: 'pin', id: '1', holds: 'k', x: 156, y: 48 },
    { type: 'shelf', x: 190, y: 46, w: 30 },
    { type: 'bucket', id: 'm', x: 195, y: 46, dir: -1, mat: 'STONE', amount: 40 },
    { type: 'pin', id: '2', holds: 'm', x: 212, y: 38 },
    { type: 'shelf', x: 70, y: 34, w: 50 },
    { type: 'can', id: 'c', x: 118, y: 34, dir: 1, mat: 'WATER', amount: 320 },
    { type: 'pin', id: '3', holds: 'c', x: 82, y: 26 },
  ] });
L.push(big({ name: 'Feed the heap', kind: 'machine', makes: 'COMPOST', need: 320, well: 420, rich: 200,
  tip: 'Compost soaked in plant food is the richest. But neat feed burns compost to ash.',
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
L.push(big({ name: 'Leaf mould', kind: 'machine', makes: 'COMPOST', need: 380, well: 470, best: 530,
  tip: 'Make compost. Neat feed burns compost to ash, and grit spoils the jar.',
  spine: 230,
  pieces: [
    { type: 'chamber', x: 104, y: 14, w: 56, h: 50, label: 'Leaf mould' },
    { type: 'chamber', x: 160, y: 14, w: 54, h: 50, label: 'Feed' },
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
    { type: 'fill', mat: 'FEED', x: 162, y: 50, w: 48, h: 10 },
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
L.push(big({ name: 'Counterweight', kind: 'machine', makes: 'FOOD', need: 450, well: 600, best: 700,
  tip: 'The jar valve opens when the bucket on the rope is heavy enough. Grit is heavy.',
  spine: 240,
  pieces: [
    { type: 'chamber', x: 56, y: 10, w: 46, h: 36, label: 'Grit' },
    { type: 'chamber', x: 102, y: 10, w: 50, h: 36, label: 'Feed' },
    { type: 'chamber', x: 100, y: 40, w: 52, h: 54, label: 'Water' },
    { type: 'pipe', pts: [[240, 40], [200, 40], [200, 120], [160, 120]] },
    { type: 'gauge', x: 200, y: 160, r: 10, kind: 'clock' },
    { type: 'gauge', x: 290, y: 90, r: 8 },
    { type: 'pulley', id: 'P', bucket: { x: 58, y: 150, w: 40, h: 16 }, gate: { x: 112, y: 90, w: 26, h: 3 }, need: 300, drop: 14, wheels: [[78, 4], [125, 4]] },
    // grit hopper: a sloping pin floor over the shaft, and a door into the feed tank
    { type: 'plate', x: 56, y: 16, w: 4, h: 112 },
    { type: 'plate', x: 100, y: 16, w: 2, h: 14 },
    { type: 'fill', mat: 'STONE', x: 60, y: 34, w: 40, h: 5 },
    { type: 'pin', id: '1', x1: 60, y1: 40, x2: 99, y2: 46 },
    { type: 'pin', id: '2', x: 100, y: 30, len: 16, vertical: true, end: -1 },
    // feed tank above the water tank
    { type: 'plate', x: 150, y: 16, w: 4, h: 78 },
    { type: 'fill', mat: 'FEED', x: 102, y: 36, w: 48, h: 8 },
    { type: 'pin', id: '3', x: 102, y: 46, len: 48 },
    // water tank: a door low in its left wall, and the valve in its floor
    { type: 'plate', x: 100, y: 46, w: 2, h: 30 },
    { type: 'pin', id: '4', x: 100, y: 76, len: 14, vertical: true, end: -1 },
    { type: 'fill', mat: 'WATER', x: 102, y: 78, w: 48, h: 10 },
    { type: 'plate', x: 98, y: 90, w: 14, h: 4 }, { type: 'plate', x: 138, y: 90, w: 16, h: 4 },
    { type: 'plate', x: 98, y: 94, w: 4, h: 34 },
    { type: 'jar', x: 104, y: 182, w: 46, h: 30 },
  ] }, 1.5, 105, 16));
})(typeof window !== 'undefined' ? window : globalThis);
