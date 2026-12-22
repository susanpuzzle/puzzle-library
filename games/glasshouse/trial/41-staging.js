L.push({ sample: true, solution: '4231', name: 'The staging (sample)', tip: 'Two pins cross under the shelf: whichever you leave in place becomes a ramp.', need: 330, well: 520, feed: 200,
  pieces: [
    // the plant on the floor, and a funnel over it
    { type: 'plant', x: 100, y: 212 },
    { type: 'funnel', x: 100, y: 124, top: 18, neck: 5, h: 10 },
    // tiered staging: three boards stepping up to the right
    { type: 'board', x: 146, y: 118, w: 172, legs: [150, 228, 300] },
    { type: 'board', x: 156, y: 78, w: 38, to: 118, legs: [160] },
    { type: 'board', x: 206, y: 78, w: 112, to: 118, legs: [210, 300] },
    { type: 'board', x: 222, y: 40, w: 96, to: 78, legs: [226, 300] },
    // the water butt on the bottom tier; its sluice slides aside when the stone plate is heavy
    { type: 'butt', x: 186, y: 118, w: 30, h: 28, gap: 12, side: -1 },
    { type: 'fill', mat: 'WATER', x: 189, y: 100, w: 24, h: 15 },
    { type: 'push', id: 'S', wall: { x: 186, y: 106, w: 3, h: 9 }, pad: { x: 219, y: 64, w: 26, h: 12, lips: [6, 12] }, need: 120, dir: -1 },
    // from the bottom tier down a gutter to the funnel
    { type: 'gutter', x1: 146, y1: 119, x2: 114, y2: 122, cap: false },
    // the crossing pins under the top tier
    { type: 'pin', id: '3', x1: 172, y1: 48, x2: 228, y2: 72 },
    { type: 'pin', id: '4', x1: 228, y1: 48, x2: 172, y2: 72 },
    // a trug on the middle tier catches whatever runs off to the left
    { type: 'trug', x: 158, y: 78, w: 26, h: 8 },
    // food on a little shelf, pebbles on the top tier
    { type: 'shelf', x: 176, y: 32, w: 30 },
    { type: 'bottle', id: 'f', x: 186, y: 32, dir: 1, mat: 'FOOD', amount: 260 },
    { type: 'pin', id: '1', holds: 'f', x: 180, y: 24 },
    { type: 'bucket', id: 'b', x: 238, y: 40, dir: -1, mat: 'STONE', amount: 170 },
    { type: 'pin', id: '2', holds: 'b', x: 254, y: 32 },
    // clutter on the staging
    { type: 'prop', kind: 'pots', x: 296, y: 40 }, { type: 'prop', kind: 'gloves', x: 268, y: 40 },
    { type: 'prop', kind: 'seedtray', x: 256, y: 78 }, { type: 'prop', kind: 'twine', x: 300, y: 78 },
    { type: 'prop', kind: 'potsLow', x: 236, y: 118 }, { type: 'prop', kind: 'trowel', x: 256, y: 118 }, { type: 'prop', kind: 'can', x: 286, y: 118 },
    { type: 'prop', kind: 'pots', x: 170, y: 212 }, { type: 'prop', kind: 'can', x: 250, y: 212 },
  ] });
