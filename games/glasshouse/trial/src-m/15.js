L.push({ solution: '12A3', name: 'Sticky compost', kind: 'machine', makes: 'COMPOST', need: 100, well: 125, rich: 200,
  tip: 'Rich compost, with no grit. Grit rolls; compost is sticky.',
  spine: 280,
  pieces: [
    { type: 'chamber', x: 108, y: 40, w: 100, h: 60, label: 'Compost and grit', lx: 158, ly: 52 },
    { type: 'chamber', x: 108, y: 104, w: 100, h: 60, label: 'Feed' },
    { type: 'chamber', x: 200, y: 96, w: 54, h: 48, label: 'Water' },
    { type: 'plate', x: 112, y: 46, w: 4, h: 28 }, { type: 'plate', x: 112, y: 100, w: 4, h: 76 },
    { type: 'plate', x: 200, y: 46, w: 4, h: 74 }, { type: 'plate', x: 200, y: 140, w: 4, h: 36 },
    // the ramp, down to the left and out through a door to the waste; a stop holds back what lies on it
    { type: 'pin', id: 'A', x1: 202, y1: 69, x2: 100, y2: 96 },
    { type: 'pin', id: '1', x: 130, y: 76, len: 13, vertical: true, end: -1 },
    { type: 'fill', mat: 'STONE', x: 132, y: 73, w: 16, h: 6 },
    { type: 'fill', mat: 'COMPOST', x: 154, y: 56, w: 44, h: 12 },
    { type: 'drain', x: 60, w: 48 },
    // the feed chamber below, with the water tank beside it behind a door
    { type: 'pin', id: '2', x: 200, y: 120, len: 20, vertical: true, end: -1 },
    { type: 'plate', x: 200, y: 140, w: 54, h: 4 }, { type: 'plate', x: 250, y: 100, w: 4, h: 44 },
    { type: 'fill', mat: 'WATER', x: 204, y: 126, w: 46, h: 12 },
    { type: 'fill', mat: 'FEED', x: 116, y: 152, w: 84, h: 4 }, { type: 'pin', id: '3', x: 116, y: 158, len: 84 },
    { type: 'jar', x: 114, y: 182, w: 92, h: 30 },
  ] });
