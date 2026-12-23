L.push({ solution: '21453', name: 'Into the mix', kind: 'machine', makes: 'COMPOST', need: 90, well: 120, rich: 160,
  tip: 'Rich compost, with no grit.',
  spine: 262,
  pieces: [
    { type: 'chamber', x: 132, y: 14, w: 56, h: 46, label: 'Compost' },
    { type: 'chamber', x: 132, y: 62, w: 56, h: 48, label: 'Feed' },
    { type: 'chamber', x: 180, y: 50, w: 52, h: 48, label: 'Water' },
    { type: 'chamber', x: 132, y: 116, w: 56, h: 48, label: 'Grit', lx: 152, ly: 156 },
    { type: 'gauge', x: 170, y: 124, r: 5 },
    { type: 'plate', x: 136, y: 20, w: 4, h: 156 }, { type: 'plate', x: 180, y: 20, w: 4, h: 58 },
    // compost at the top
    { type: 'fill', mat: 'COMPOST', x: 140, y: 40, w: 40, h: 14 }, { type: 'pin', id: '1', x: 140, y: 56, len: 40 },
    // the feed chamber, with the water tank beside it behind a door
    { type: 'pin', id: '2', x: 180, y: 78, len: 18, vertical: true, end: -1 },
    { type: 'plate', x: 180, y: 96, w: 48, h: 4 }, { type: 'plate', x: 224, y: 56, w: 4, h: 44 },
    { type: 'fill', mat: 'WATER', x: 184, y: 84, w: 40, h: 10 },
    { type: 'plate', x: 180, y: 100, w: 4, h: 26 },
    { type: 'fill', mat: 'FEED', x: 140, y: 103, w: 40, h: 3 }, { type: 'pin', id: '3', x: 140, y: 108, len: 40 },
    // the grit sump: a sloping floor down to a door onto the waste ledge
    { type: 'pin', id: '4', x: 180, y: 126, len: 34, vertical: true, end: -1 },
    { type: 'fill', mat: 'STONE', x: 140, y: 111, w: 18, h: 10 }, { type: 'pin', id: '5', x1: 140, y1: 122, x2: 180, y2: 160 },
    { type: 'plate', x: 180, y: 160, w: 4, h: 4 }, { type: 'plate', x: 182, y: 166, w: 2, h: 46 },
    { type: 'drain', x: 184, w: 40 },
    { type: 'jar', x: 134, y: 182, w: 47, h: 30 },
  ] });
