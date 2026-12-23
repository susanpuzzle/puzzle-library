L.push({ solution: '213', name: 'The Archimedes screw', kind: 'machine', makes: 'FOOD', need: 300, well: 420, best: 480,
  tip: 'Plant food. The screw lifts whatever reaches its foot, but only while its weight runs down.',
  spine: 290,
  pieces: [
    { type: 'chamber', x: 14, y: 140, w: 52, h: 70, label: 'Water' },
    { type: 'chamber', x: 152, y: 96, w: 60, h: 76, label: 'Feed' },
    { type: 'pipe', pts: [[230, 60], [260, 60], [260, 190], [240, 190]] },
    { type: 'gauge', x: 290, y: 40, r: 9, kind: 'clock' },
    // the water sump, with a door into the screw's intake
    { type: 'plate', x: 16, y: 150, w: 4, h: 58 },
    { type: 'plate', x: 16, y: 204, w: 64, h: 4 },
    { type: 'fill', mat: 'WATER', x: 20, y: 194, w: 40, h: 10 },
    { type: 'plate', x: 60, y: 150, w: 2, h: 38 },
    { type: 'pin', id: '2', x: 60, y: 188, len: 16, vertical: true, end: -1 },
    { type: 'screw', id: 'S', x1: 72, y1: 203, x2: 162, y2: 116, r: 4, run: 1600, rate: 3 },
    { type: 'pin', id: '1', holds: 'S', x: 176, y: 86, side: 1 },
    // the mixing chamber with the feed in it, over the jar
    { type: 'plate', x: 154, y: 122, w: 4, h: 54 }, { type: 'plate', x: 208, y: 122, w: 4, h: 54 },
    { type: 'fill', mat: 'FEED', x: 158, y: 157, w: 50, h: 5 },
    { type: 'pin', id: '3', x: 158, y: 162, len: 50 },
    { type: 'jar', x: 150, y: 182, w: 64, h: 30 },
  ] });
