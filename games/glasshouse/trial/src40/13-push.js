L.push({ name: 'The stone press', kind: 'machine', makes: 'COMPOST', need: 120, well: 150, rich: 270,
  tip: 'Rich compost. The oak wall slides aside when enough stones weigh down its brass plate.',
  spine: 60,
  pieces: [
    { type: 'chamber', x: 78, y: 0, w: 56, h: 32, label: 'Water' },
    { type: 'chamber', x: 222, y: 0, w: 56, h: 32, label: 'Feed' },
    { type: 'chamber', x: 146, y: 30, w: 64, h: 38, label: 'Mixing' },
    { type: 'chamber', x: 146, y: 68, w: 64, h: 46, label: 'Compost' },
    { type: 'chamber', x: 232, y: 70, w: 60, h: 42, label: 'Stones' },
    { type: 'pipe', pts: [[60, 140], [86, 140], [86, 120], [104, 120]] },
    { type: 'gauge', x: 30, y: 150, r: 8 },
    { type: 'gauge', x: 220, y: 160, r: 9, kind: 'clock' },
    // water and feed tanks pour down chutes into the mixing chamber
    { type: 'plate', x: 80, y: 6, w: 4, h: 24 }, { type: 'plate', x: 128, y: 6, w: 4, h: 24 },
    { type: 'fill', mat: 'WATER', x: 84, y: 20, w: 44, h: 8 },
    { type: 'pin', id: '2', x: 84, y: 30, len: 44 },
    { type: 'chute', x1: 76, y1: 36, x2: 162, y2: 46 },
    { type: 'plate', x: 68, y: 28, w: 8, h: 10 },
    { type: 'plate', x: 224, y: 6, w: 4, h: 24 }, { type: 'plate', x: 272, y: 6, w: 4, h: 24 },
    { type: 'fill', mat: 'FEED', x: 228, y: 24, w: 44, h: 4 },
    { type: 'pin', id: '3', x: 228, y: 30, len: 44 },
    { type: 'chute', x1: 280, y1: 36, x2: 194, y2: 46 },
    { type: 'plate', x: 280, y: 28, w: 8, h: 10 },
    // the mixing chamber over the compost
    { type: 'plate', x: 148, y: 50, w: 4, h: 40 }, { type: 'plate', x: 204, y: 50, w: 4, h: 64 },
    { type: 'pin', id: '4', x: 152, y: 66, len: 52 },
    // compost on a floor sloping down to the oak wall
    { type: 'chute', x1: 206, y1: 112, x2: 150, y2: 104 },
    { type: 'fill', mat: 'COMPOST', x: 152, y: 84, w: 52, h: 18 },
    { type: 'push', id: 'W', wall: { x: 148, y: 90, w: 4, h: 18 }, pad: { x: 240, y: 150, w: 44, h: 12 }, need: 160, dir: -1 },
    // the shaft down to the jar
    { type: 'plate', x: 108, y: 104, w: 4, h: 72 }, { type: 'plate', x: 148, y: 110, w: 4, h: 66 },
    { type: 'jar', x: 104, y: 182, w: 52, h: 30 },
    // the stone hopper drops onto the plate
    { type: 'plate', x: 234, y: 84, w: 4, h: 30 }, { type: 'plate', x: 286, y: 84, w: 4, h: 30 },
    { type: 'fill', mat: 'STONE', x: 238, y: 96, w: 48, h: 14 },
    { type: 'pin', id: '1', x: 238, y: 112, len: 48 },
    { type: 'drain', x: 214, w: 102 },
  ] });
