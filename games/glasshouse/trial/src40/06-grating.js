L.push({ solution: '12', name: 'Under the grating', tip: 'A grating holds pebbles back, but plant food that soaks through pebbles is only water after.', need: 300, well: 700, feed: 495,
  pieces: [
    { type: 'shelf', x: 30, y: 60, w: 36 },
    { type: 'bottle', id: 's', x: 46, y: 60, dir: 1, mat: 'FOOD', amount: 0, carry: true },
    { type: 'pin', id: '1', holds: 's', x: 36, y: 52 },
    { type: 'gutter', x1: 50, y1: 88, x2: 182, y2: 108, cap: false },
    { type: 'post', x: 110, y: 98, w: 5, h: 114 },
    // the tank: pebbles on the left, water on the right, one pin under both
    { type: 'wall', x: 170, y: 56, w: 4, h: 46 },
    { type: 'wall', x: 199, y: 56, w: 3, h: 46 },
    { type: 'wall', x: 228, y: 56, w: 4, h: 46 },
    { type: 'fill', mat: 'STONE', x: 174, y: 86, w: 25, h: 14 },
    { type: 'fill', mat: 'WATER', x: 202, y: 76, w: 26, h: 24 },
    { type: 'pin', id: '2', x: 174, y: 100, len: 54 },
    // the grating over the plant
    { type: 'tray', x: 168, y: 114, w: 64, h: 12, hole: [2, 60] },
    { type: 'grate', x: 170, y: 124, w: 60 },
    { type: 'funnel', x: 200, y: 130, top: 62, neck: 5, h: 12 },
    { type: 'plant', x: 200, y: 212 },
  ] });
