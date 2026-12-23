L.push({ solution: '123', name: 'The side door', kind: 'machine', makes: 'COMPOST', need: 60, well: 80, rich: 160,
  tip: 'Compost soaked in plant food is rich. Neat feed burns compost to ash.',
  spine: 250,
  pieces: [
    { type: 'chamber', x: 92, y: 30, w: 52, h: 46, label: 'Water' },
    { type: 'chamber', x: 144, y: 60, w: 52, h: 46, label: 'Feed' },
    { type: 'chamber', x: 144, y: 108, w: 52, h: 56, label: 'Compost' },
    // water tank, up on the left, its door low in the right-hand wall
    { type: 'plate', x: 96, y: 36, w: 4, h: 46 }, { type: 'plate', x: 96, y: 82, w: 52, h: 4 },
    { type: 'plate', x: 144, y: 36, w: 4, h: 30 }, { type: 'pin', id: '1', x: 144, y: 66, len: 16, vertical: true, end: -1 },
    { type: 'fill', mat: 'WATER', x: 100, y: 58, w: 44, h: 22 },
    // feed chamber over the compost
    { type: 'plate', x: 188, y: 66, w: 4, h: 110 }, { type: 'plate', x: 144, y: 86, w: 4, h: 90 },
    { type: 'fill', mat: 'FEED', x: 148, y: 98, w: 40, h: 4 }, { type: 'pin', id: '2', x: 148, y: 104, len: 40 },
    { type: 'fill', mat: 'COMPOST', x: 148, y: 140, w: 40, h: 16 }, { type: 'pin', id: '3', x: 148, y: 160, len: 40 },
    { type: 'jar', x: 142, y: 182, w: 52, h: 30 },
  ] });
