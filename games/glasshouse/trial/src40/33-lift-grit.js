L.push({ solution: '213', name: 'Counterweight and screw', kind: 'machine', makes: 'FOOD', need: 420, well: 540, best: 620,
  tip: 'Plant food.',
  spine: 300,
  pieces: [
    { type: 'chamber', x: 10, y: 120, w: 60, h: 50, label: 'Sump' },
    { type: 'chamber', x: 150, y: 74, w: 60, h: 80, label: 'Feed' },
    { type: 'gauge', x: 290, y: 40, r: 9, kind: 'clock' },
    // the sump: water and grit together, with a door into the screw's foot
    { type: 'plate', x: 12, y: 128, w: 4, h: 76 }, { type: 'plate', x: 12, y: 204, w: 76, h: 3 },
    { type: 'fill', mat: 'WATER', x: 16, y: 186, w: 44, h: 18 },
        { type: 'plate', x: 60, y: 128, w: 2, h: 60 },
    { type: 'pin', id: '2', x: 60, y: 188, len: 16, vertical: true, end: -1 },
    { type: 'screw', id: 'S', x1: 74, y1: 203, x2: 166, y2: 70, r: 4, run: 1500, rate: 4, speed: 1.2 },
    { type: 'pin', id: '1', holds: 'S', x: 116, y: 34, side: -1 },
    { type: 'plate', x: 84, y: 186, w: 4, h: 18 },
    // the grit hopper, over a chute down to the pulley's bucket
    { type: 'chamber', x: 228, y: 40, w: 50, h: 40, label: 'Grit' },
    { type: 'plate', x: 230, y: 50, w: 4, h: 30 }, { type: 'plate', x: 272, y: 50, w: 4, h: 30 },
    { type: 'fill', mat: 'STONE', x: 234, y: 72, w: 38, h: 6 },
    { type: 'pin', id: '3', x: 234, y: 80, len: 38 },
    // the pulley: grit in its bucket lifts the gate in the mixing chamber's floor
    { type: 'pulley', id: 'P', bucket: { x: 232, y: 112, w: 44, h: 18 }, gate: { x: 156, y: 150, w: 48, h: 3 }, need: 240, drop: 14, wheels: [[254, 6], [180, 6]] },
    { type: 'plate', x: 152, y: 78, w: 4, h: 76 }, { type: 'plate', x: 204, y: 78, w: 4, h: 76 },
    { type: 'fill', mat: 'FEED', x: 156, y: 142, w: 48, h: 8 },
    { type: 'jar', x: 146, y: 176, w: 70, h: 36 },
  ] });
