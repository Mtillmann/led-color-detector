import { CELL, GROUPS } from './leds.js';

const COUNT = 45, SPACING = 55, TRAIL = 14, MIN_EDGE = 3;

/** Points on edges of the picture that move along with it, to show what the motion tracking sees. */
export function createPoints() {
  let points = [];
  return ({ cells, columns, rows, motion }, leds) => {
    if (!motion) return points = [];
    const start = GROUPS.length * columns * rows * 4;
    const gray = (x, y) => cells[start + (y * columns + x) * 4] + cells[start + (y * columns + x) * 4 + 1] / 255;
    const edge = (x, y) => (x < 1 || y < 1 || x >= columns - 1 || y >= rows - 1 ? 0
      : (gray(x + 1, y) - gray(x - 1, y)) ** 2 + (gray(x, y + 1) - gray(x, y - 1)) ** 2);

    for (const point of points) {
      point.x += motion.x;
      point.y += motion.y;
      point.trail.push({ x: point.x, y: point.y });
      if (point.trail.length > TRAIL) point.trail.shift();
    }
    // Drop points that left the picture or their edge
    points = points.filter(({ x, y }) => {
      const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (edge(cx + dx, cy + dy) > MIN_EDGE) return true;
      return false;
    });
    if (points.length < COUNT * 0.8) {
      const candidates = [];
      for (let y = 1; y < rows - 1; y++) {
        for (let x = 1; x < columns - 1; x++) {
          const strength = edge(x, y);
          if (strength > MIN_EDGE * 2) candidates.push({ x: (x + 0.5) * CELL, y: (y + 0.5) * CELL, strength });
        }
      }
      candidates.sort((a, b) => b.strength - a.strength);
      for (const { x, y } of candidates) {
        if (points.length >= COUNT) break;
        if ([...points, ...leds].some((other) => Math.hypot(other.x - x, other.y - y) < SPACING)) continue;
        points.push({ x, y, trail: [{ x, y }] });
      }
    }
    return points;
  };
}

/** Small crosses with trails, neighbors are connected. */
export function drawPoints(context, points, size) {
  context.save();
  context.strokeStyle = '#fff';
  context.lineWidth = size / 18;
  context.globalAlpha = 0.25;
  context.beginPath();
  points.forEach((a, i) => {
    const near = points.slice(i + 1).map((b) => ({ b, distance: Math.hypot(a.x - b.x, a.y - b.y) }))
      .filter(({ distance }) => distance < SPACING * 2.5).sort((c, d) => c.distance - d.distance).slice(0, 2);
    for (const { b } of near) {
      context.moveTo(a.x, a.y);
      context.lineTo(b.x, b.y);
    }
  });
  context.stroke();
  // Trails fade out towards their end
  for (let step = 1; step < TRAIL; step++) {
    context.globalAlpha = 0.7 * step / TRAIL;
    context.beginPath();
    for (const { trail } of points) {
      const i = trail.length - TRAIL + step;
      if (i < 1) continue;
      context.moveTo(trail[i - 1].x, trail[i - 1].y);
      context.lineTo(trail[i].x, trail[i].y);
    }
    context.stroke();
  }
  context.globalAlpha = 0.9;
  context.beginPath();
  for (const { x, y } of points) {
    context.moveTo(x - size * 0.2, y);
    context.lineTo(x + size * 0.2, y);
    context.moveTo(x, y - size * 0.2);
    context.lineTo(x, y + size * 0.2);
  }
  context.stroke();
  context.restore();
}
