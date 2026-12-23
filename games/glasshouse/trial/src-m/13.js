L.push({ solution: '1DS23', name: 'Ramp to the sump', kind: 'machine', makes: 'FOOD', need: 200, well: 250, best: 275,
  tip: 'Plant food, with no grit.',
  spine: 270,
  pieces: [
    { type: 'chamber', x: 156, y: 6, w: 48, h: 40, label: 'Water' },
    { type: 'chamber', x: 156, y: 48, w: 48, h: 36, label: 'Feed' },
    { type: 'chamber', x: 76, y: 96, w: 52, h: 60, label: 'Sump', lx: 96, ly: 106 },
    // the shaft
    { type: 'plate', x: 120, y: 60, w: 4, h: 40 }, { type: 'plate', x: 120, y: 120, w: 4, h: 4 },
    { type: 'plate', x: 200, y: 12, w: 4, h: 200 }, { type: 'plate', x: 156, y: 12, w: 4, h: 72 }, { type: 'plate', x: 120, y: 60, w: 40, h: 4 },
    { type: 'fill', mat: 'WATER', x: 160, y: 26, w: 40, h: 16 }, { type: 'pin', id: '2', x: 160, y: 44, len: 40 },
    { type: 'fill', mat: 'FEED', x: 160, y: 76, w: 40, h: 4 }, { type: 'pin', id: '3', x: 160, y: 82, len: 40 },
    // the ramp runs down to the left, through the shaft wall into the sump; grit waits on it behind a stop
    { type: 'pin', id: 'A', x1: 199, y1: 90, x2: 96, y2: 118 },
    { type: 'pin', id: '1', x: 150, y: 85, len: 18, vertical: true, end: -1 },
    { type: 'fill', mat: 'STONE', x: 152, y: 88, w: 30, h: 6 },
    { type: 'drain', x: 128, w: 72 },
    // the sump: a sloping floor down to a door in its right wall, which opens over the waste
    { type: 'plate', x: 76, y: 100, w: 4, h: 80 },
    { type: 'pin', id: 'D', x: 120, y: 124, len: 24, vertical: true, end: -1 },
    { type: 'pin', id: 'S', x1: 80, y1: 126, x2: 120, y2: 148 },
    { type: 'plate', x: 120, y: 148, w: 8, h: 2 }, { type: 'plate', x: 126, y: 156, w: 2, h: 56 },
    { type: 'jar', x: 80, y: 182, w: 44, h: 30 },
  ] });
