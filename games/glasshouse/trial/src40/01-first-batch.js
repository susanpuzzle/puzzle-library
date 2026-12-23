L.push({ solution: '123', name: 'First batch', kind: 'machine', makes: 'FOOD', need: 300, well: 440, best: 520,
  tip: 'Pull the brass pins to make plant food. Neat feed must never reach the jar.',
  spine: 160,
  pieces: [
    { type: 'chamber', x: 34, y: 24, w: 80, h: 68, label: 'Water' },
    { type: 'chamber', x: 206, y: 24, w: 80, h: 68, label: 'Feed' },
    { type: 'chamber', x: 114, y: 104, w: 92, h: 72, label: 'Mixing' },
    { type: 'pipe', pts: [[160, 30], [128, 30], [128, 50], [116, 50]] },
    { type: 'pipe', pts: [[160, 40], [192, 40], [192, 60], [204, 60]] },
    { type: 'gauge', x: 70, y: 150, r: 10, kind: 'clock' },
    { type: 'gauge', x: 250, y: 150, r: 8 },
    // water tank, left
    { type: 'plate', x: 36, y: 50, w: 4, h: 42 }, { type: 'plate', x: 108, y: 50, w: 4, h: 42 },
    { type: 'fill', mat: 'WATER', x: 40, y: 76, w: 68, h: 12 },
    { type: 'pin', id: '1', x: 40, y: 90, len: 68 },
    { type: 'chute', x1: 34, y1: 98, x2: 120, y2: 120 },
    { type: 'plate', x: 22, y: 90, w: 14, h: 12 },
    // feed tank, right
    { type: 'plate', x: 208, y: 50, w: 4, h: 42 }, { type: 'plate', x: 280, y: 50, w: 4, h: 42 },
    { type: 'fill', mat: 'FEED', x: 212, y: 84, w: 68, h: 4 },
    { type: 'pin', id: '2', x: 212, y: 90, len: 68 },
    { type: 'chute', x1: 286, y1: 98, x2: 200, y2: 120 },
    { type: 'plate', x: 284, y: 90, w: 14, h: 12 },
    // the mixing chamber and its outlet
    { type: 'plate', x: 116, y: 124, w: 4, h: 52 }, { type: 'plate', x: 200, y: 124, w: 4, h: 52 },
    { type: 'plate', x: 116, y: 172, w: 30, h: 4 }, { type: 'plate', x: 174, y: 172, w: 30, h: 4 },
    { type: 'pin', id: '3', x: 146, y: 172, len: 28 },
    { type: 'jar', x: 136, y: 182, w: 48, h: 30 },
  ] });
