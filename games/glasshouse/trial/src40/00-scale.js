// try-out helper: blow a machine level up by k about (ox, oy), keeping plate and pin thickness
const big = (lv, k, ox, oy) => {
  const X = x => Math.round(ox + (x - ox) * k), Y = y => Math.min(212, Math.round(oy + (y - oy) * k));
  for (const key of ['need', 'well', 'best', 'rich']) if (lv[key]) lv[key] = Math.round(lv[key] * k * k);
  if (lv.spine) lv.spine = X(lv.spine);
  for (const p of lv.pieces) {
    const t = p.type;
    if (t === 'plate') {
      if (p.h >= p.w) { const y0 = Y(p.y), y1 = Y(p.y + p.h), x0 = X(p.x); p.w = Math.max(p.w, X(p.x + p.w) - x0); p.x = x0; p.y = Math.max(0, y0 - 2); p.h = Math.min(212, y1 + 2) - p.y; }
      else { const x0 = X(p.x), x1 = X(p.x + p.w), y0 = Y(p.y); p.h = Math.max(p.h, Y(p.y + p.h) - y0); p.x = x0 - 2; p.w = x1 - x0 + 4; p.y = y0; }
    } else if (t === 'pin' && p.x2 !== undefined) {   // stretch a little past both ends so it still meets the walls
      p.x1 = X(p.x1); p.y1 = Y(p.y1); p.x2 = X(p.x2); p.y2 = Y(p.y2);
      const l = Math.hypot(p.x2 - p.x1, p.y2 - p.y1), ux = (p.x2 - p.x1) / l, uy = (p.y2 - p.y1) / l;
      p.x1 = Math.round(p.x1 - ux * 3); p.y1 = Math.round(p.y1 - uy * 3); p.x2 = Math.round(p.x2 + ux * 2); p.y2 = Math.round(p.y2 + uy * 2);
    }
    else if (t === 'pin') { if (p.vertical) { const y0 = Y(p.y), y1 = Y(p.y + p.len); p.x = X(p.x); p.y = y0 - 1; p.len = y1 - y0 + 2; } else { const x0 = X(p.x), x1 = X(p.x + p.len); p.x = x0 - 1; p.len = x1 - x0 + 2; p.y = Y(p.y); } }
    else if (t === 'fill' || t === 'chamber') { const x0 = X(p.x), x1 = X(p.x + p.w), y0 = Y(p.y), y1 = Y(p.y + p.h); Object.assign(p, { x: x0, w: x1 - x0, y: y0, h: y1 - y0 }); }
    else if (t === 'chute') { p.x1 = X(p.x1); p.y1 = Y(p.y1); p.x2 = X(p.x2); p.y2 = Y(p.y2); }
    else if (t === 'pipe') p.pts = p.pts.map(([x, y]) => [X(x), Y(y)]);
    else if (t === 'gauge') { p.x = X(p.x); p.y = Y(p.y); }
    else if (t === 'jar') { const x0 = X(p.x), x1 = X(p.x + p.w); p.x = x0; p.w = x1 - x0; }
    else if (t === 'drain') { const x0 = X(p.x), x1 = X(p.x + p.w); p.x = x0; p.w = Math.min(316 - x0, x1 - x0); }
    else if (t === 'pulley') { for (const o of [p.bucket, p.gate]) { const x0 = X(o.x), x1 = X(o.x + o.w); o.x = x0 - 1; o.w = x1 - x0 + 2; o.y = Y(o.y); } if (p.wheels) p.wheels = p.wheels.map(([x, y]) => [X(x), y]); p.need = Math.round(p.need * k * k); }
  }
  return lv;
};
