L.push({ solution: 'A1A4B3', name: 'Muddy water', tip: 'The tank’s water brings its gravel with it. Two flaps, three ways down.', need: 300, well: 440, feed: 480,
  pieces: [
    // a tank of water over gravel, the weedkiller and the plant food, all onto one gutter
    { type: 'wall', x: 248, y: 36, w: 4, h: 26 }, { type: 'wall', x: 296, y: 36, w: 4, h: 26 },
    { type: 'fill', mat: 'WATER', x: 252, y: 42, w: 44, h: 12 },
    { type: 'fill', mat: 'STONE', x: 252, y: 54, w: 44, h: 6 },
    { type: 'pin', id: '4', x: 252, y: 60, len: 44 },
    { type: 'shelf', x: 214, y: 36, w: 28 },
    { type: 'bottle', id: 'k', x: 222, y: 36, dir: -1, mat: 'WEEDKILLER', amount: 30 },
    { type: 'pin', id: '1', holds: 'k', x: 236, y: 28 },
    { type: 'shelf', x: 180, y: 52, w: 30 },
    { type: 'bottle', id: 'f', x: 190, y: 52, dir: -1, mat: 'FOOD', amount: 0, carry: true },
    { type: 'pin', id: '3', holds: 'f', x: 204, y: 44 },
    { type: 'plate', x: 300, y: 62, w: 4, h: 12 },
    { type: 'gutter', x1: 300, y1: 72, x2: 150, y2: 96, cap: false },
    { type: 'weeds', x: 186, y: 81, w: 9, h: 8 },
    // flap A: onward, or down into the drain bin
    { type: 'flap', id: 'A', x: 128, y: 98, w: 22, hinge: 'left' },
    { type: 'drain', x: 118, w: 40 },
    { type: 'gutter', x1: 128, y1: 100, x2: 86, y2: 108, cap: false },
    // flap B: straight down to the plant, or on into the pot of pebbles
    { type: 'flap', id: 'B', x: 64, y: 110, w: 22, hinge: 'left' },
    { type: 'gutter', x1: 64, y1: 112, x2: 54, y2: 116, cap: false },
    { type: 'flowerpot', x: 50, y: 146, r: 10, h: 24, fill: 'STONE', fillH: 8, hole: 9 },
    { type: 'grate', x: 36, y: 147, w: 28 },
    { type: 'post', x: 168, y: 96, w: 5, h: 116 },
    { type: 'funnel', x: 70, y: 154, top: 56, neck: 5, h: 10 },
    { type: 'plant', x: 70, y: 212 },
  ] });
