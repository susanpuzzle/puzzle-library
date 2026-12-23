L.push({ solution: '1423', name: 'The ramp', kind: 'machine', makes: 'FOOD', need: 300, well: 380, best: 430,
  tip: 'Plant food, with no grit. A sloping pin is a ramp: whatever lands on it rolls off the low end.',
  spine: 262,
  pieces: [
    { type: 'chamber', x: 158, y: 8, w: 56, h: 40, label: 'Water' },
    { type: 'chamber', x: 158, y: 48, w: 56, h: 36, label: 'Feed' },
    { type: 'chamber', x: 106, y: 86, w: 108, h: 84, label: 'Mixing', lx: 160, ly: 150 },
    { type: 'plate', x: 110, y: 70, w: 4, h: 26 }, { type: 'plate', x: 110, y: 128, w: 4, h: 48 },
    { type: 'plate', x: 206, y: 14, w: 4, h: 162 }, { type: 'plate', x: 158, y: 14, w: 4, h: 74 }, { type: 'plate', x: 110, y: 70, w: 52, h: 4 },
    { type: 'fill', mat: 'WATER', x: 162, y: 28, w: 44, h: 16 }, { type: 'pin', id: '2', x: 162, y: 46, len: 44 },
    { type: 'fill', mat: 'FEED', x: 162, y: 76, w: 44, h: 5 }, { type: 'pin', id: '3', x: 162, y: 82, len: 44 },
    // the ramp runs from the right wall, down and out through a door in the left wall; grit waits on it behind a stop
    { type: 'pin', id: '4', x1: 205, y1: 92, x2: 100, y2: 124 },
    { type: 'pin', id: '1', x: 150, y: 94, len: 14, vertical: true, end: -1 },
    { type: 'fill', mat: 'STONE', x: 152, y: 92, w: 34, h: 8 },
    { type: 'drain', x: 60, w: 48 },
    { type: 'jar', x: 108, y: 182, w: 104, h: 30 },
  ] });
