L.push(big({ solution: '312', name: 'Counterweight', kind: 'machine', makes: 'FOOD', need: 160, well: 220, best: 250,
  tip: 'Plant food.',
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
    { type: 'fill', mat: 'FEED', x: 102, y: 41, w: 48, h: 3 },
    { type: 'pin', id: '3', x: 102, y: 46, len: 48 },
    // water tank: a door low in its left wall, and the valve in its floor
    { type: 'plate', x: 100, y: 46, w: 2, h: 30 },
    { type: 'pin', id: '4', x: 100, y: 76, len: 14, vertical: true, end: -1 },
    { type: 'fill', mat: 'WATER', x: 102, y: 78, w: 48, h: 10 },
    { type: 'plate', x: 98, y: 90, w: 14, h: 4 }, { type: 'plate', x: 138, y: 90, w: 16, h: 4 },
    { type: 'plate', x: 98, y: 94, w: 4, h: 34 },
    { type: 'jar', x: 104, y: 182, w: 46, h: 30 },
  ] }, 1.5, 105, 16));
