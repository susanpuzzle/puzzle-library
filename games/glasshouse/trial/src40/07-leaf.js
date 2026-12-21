L.push(big({ solution: '2431', name: 'Leaf mould', kind: 'machine', makes: 'COMPOST', need: 95, well: 118, rich: 200,
  tip: 'Rich compost, please. No grit.',
  spine: 230,
  pieces: [
    { type: 'chamber', x: 104, y: 14, w: 56, h: 50, label: 'Leaf mould' },
    { type: 'chamber', x: 160, y: 14, w: 54, h: 50, label: 'Plant food' },
    { type: 'chamber', x: 104, y: 62, w: 58, h: 40, label: 'Grit' },
    { type: 'pipe', pts: [[230, 20], [260, 20], [260, 150], [240, 150]] },
    { type: 'gauge', x: 280, y: 60, r: 9, kind: 'clock' },
    { type: 'gauge', x: 60, y: 120, r: 8 },
    // top row: leaf mould on the left, feed on the right, with a pin between them
    { type: 'plate', x: 106, y: 24, w: 4, h: 78 },
    { type: 'plate', x: 210, y: 24, w: 4, h: 40 },
    { type: 'fill', mat: 'COMPOST', x: 110, y: 46, w: 50, h: 12 },
    { type: 'pin', id: '1', x: 110, y: 60, len: 50 },
    { type: 'pin', id: '2', x: 160, y: 30, len: 30, vertical: true, end: -1 },
    { type: 'fill', mat: 'FOOD', x: 162, y: 50, w: 48, h: 10 },
    { type: 'plate', x: 162, y: 60, w: 52, h: 4 },
    // the grit chamber: a sloping pin floor, and a door into the waste shaft
    { type: 'fill', mat: 'STONE', x: 110, y: 76, w: 50, h: 8 },
    { type: 'pin', id: '3', x1: 110, y1: 86, x2: 159, y2: 100 },
    { type: 'pin', id: '4', x: 160, y: 66, len: 34, vertical: true, end: -1 },
    { type: 'plate', x: 160, y: 102, w: 4, h: 110 },
    { type: 'plate', x: 210, y: 64, w: 4, h: 148 },
    { type: 'drain', x: 164, w: 46 },
    // the shaft down to the jar
    { type: 'plate', x: 106, y: 102, w: 4, h: 74 },
    { type: 'jar', x: 110, y: 182, w: 48, h: 30 },
  ] }, 1.45, 160, 20));
