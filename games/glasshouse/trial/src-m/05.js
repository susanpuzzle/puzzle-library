L.push({ solution: '3412', name: 'The grit sump', kind: 'machine', makes: 'FOOD', need: 280, well: 380, best: 440,
  tip: 'Plant food, with no grit in the jar. Grit rolls down a sloping floor.',
  spine: 262,
  pieces: [
    { type: 'chamber', x: 132, y: 10, w: 56, h: 46, label: 'Water' },
    { type: 'chamber', x: 132, y: 62, w: 56, h: 46, label: 'Feed' },
    { type: 'chamber', x: 132, y: 116, w: 56, h: 48, label: 'Grit', lx: 152, ly: 156 },
    { type: 'gauge', x: 170, y: 124, r: 5 },
    { type: 'plate', x: 136, y: 16, w: 4, h: 160 }, { type: 'plate', x: 180, y: 16, w: 4, h: 110 },
    { type: 'fill', mat: 'WATER', x: 140, y: 36, w: 40, h: 14 }, { type: 'pin', id: '1', x: 140, y: 52, len: 40 },
    { type: 'fill', mat: 'FEED', x: 140, y: 98, w: 40, h: 6 }, { type: 'pin', id: '2', x: 140, y: 106, len: 40 },
    // the grit sump: a door low in its right-hand wall opens onto the waste chute
    { type: 'pin', id: '3', x: 180, y: 126, len: 34, vertical: true, end: -1 },
    { type: 'fill', mat: 'STONE', x: 140, y: 111, w: 18, h: 10 }, { type: 'pin', id: '4', x1: 140, y1: 122, x2: 180, y2: 160 },
    { type: 'plate', x: 180, y: 160, w: 4, h: 4 }, { type: 'plate', x: 182, y: 166, w: 2, h: 46 },
    { type: 'drain', x: 184, w: 40 },
    { type: 'jar', x: 134, y: 182, w: 47, h: 30 },
  ] });
