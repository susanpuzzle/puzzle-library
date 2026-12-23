L.push({ solution: '1A235', name: 'Two ramps', kind: 'machine', makes: 'COMPOST', need: 90, well: 110, rich: 150,
  tip: 'Rich compost, with no grit.',
  spine: 280,
  pieces: [
    { type: 'chamber', x: 156, y: 6, w: 48, h: 40, label: 'Water' },
    { type: 'chamber', x: 156, y: 48, w: 48, h: 36, label: 'Feed' },
    { type: 'chamber', x: 200, y: 124, w: 54, h: 50, label: 'Compost', lx: 227, ly: 136 },
    // the shaft, with a door low on the left (top ramp) and on the right (lower ramp)
    { type: 'plate', x: 116, y: 60, w: 4, h: 34 }, { type: 'plate', x: 116, y: 116, w: 4, h: 96 },
    { type: 'plate', x: 200, y: 12, w: 4, h: 116 }, { type: 'plate', x: 200, y: 152, w: 4, h: 26 },
    { type: 'plate', x: 156, y: 12, w: 4, h: 72 }, { type: 'plate', x: 116, y: 60, w: 44, h: 4 },
    { type: 'fill', mat: 'WATER', x: 160, y: 30, w: 40, h: 12 }, { type: 'pin', id: '2', x: 160, y: 44, len: 40 },
    { type: 'fill', mat: 'FEED', x: 160, y: 76, w: 40, h: 4 }, { type: 'pin', id: '3', x: 160, y: 82, len: 40 },
    // top ramp, down to the left and out to the waste, with grit waiting behind a stop
    { type: 'pin', id: 'A', x1: 199, y1: 90, x2: 108, y2: 114 },
    { type: 'pin', id: '1', x: 150, y: 92, len: 10, vertical: true, end: -1 },
    { type: 'fill', mat: 'STONE', x: 152, y: 88, w: 30, h: 6 },
    { type: 'drain', x: 66, w: 46 },
    // lower ramp, down to the right into the compost bin
    { type: 'pin', id: 'B', x1: 121, y1: 128, x2: 212, y2: 150 },
    { type: 'drain', x: 120, w: 80 },
    { type: 'plate', x: 250, y: 128, w: 4, h: 50 },
    { type: 'fill', mat: 'COMPOST', x: 204, y: 156, w: 46, h: 12 }, { type: 'pin', id: '5', x: 204, y: 170, len: 46 },
    { type: 'jar', x: 202, y: 182, w: 52, h: 30 },
  ] });
