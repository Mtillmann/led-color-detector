export const CELL = 8; // px

// Hue in degrees. Starting values, to be tuned with real LEDs
const ORANGE = 15, YELLOW = 42, UNSURE = 3;

// Red to yellow is one group, because the light around one LED often contains several of these hues
export const GROUPS = [
  { from: -30, to: 70, name: warmName },
  { from: 70, to: 150, name: () => 'Green' },
  { from: 210, to: 270, name: () => 'Blue' },
];

/** hue from -30 to 70 */
function warmName(hue) {
  if (Math.abs(hue - ORANGE) < UNSURE) return 'Red or orange';
  if (Math.abs(hue - YELLOW) < UNSURE) return 'Orange or yellow';
  return hue < ORANGE ? 'Red' : hue < YELLOW ? 'Orange' : 'Yellow';
}

/**
 * Finds red, orange, yellow, green and blue lights in the cells from gpu.js.
 * Cells of one group that are close together count as one light.
 * frame: only look in this part of the picture, { left, top, right, bottom }
 */
export function findLeds({ cells, columns, rows }, frame = null, minPixels = 4) {
  const isInside = (key) => {
    const x = (key % columns + 0.5) * CELL, y = (Math.floor(key / columns) + 0.5) * CELL;
    return !frame || (x >= frame.left && x <= frame.right && y >= frame.top && y <= frame.bottom);
  };
  const leds = [];
  GROUPS.forEach((group, number) => {
    const start = number * columns * rows, open = new Set();
    for (let key = 0; key < columns * rows; key++) if (cells[(start + key) * 4] && isInside(key)) open.add(key);
    for (const first of open) {
      const stack = [first];
      let pixels = 0, sumX = 0, sumY = 0, sumHue = 0;
      while (stack.length) {
        const key = stack.pop();
        if (!open.delete(key)) continue;
        const column = key % columns, row = (key - column) / columns;
        const [count, x, y, hue] = cells.subarray((start + key) * 4, (start + key) * 4 + 4);
        pixels += count;
        sumX += count * (column + x / 255) * CELL;
        sumY += count * (row + y / 255) * CELL;
        sumHue += count * (group.from + hue / 255 * (group.to - group.from));
        for (let r = Math.max(0, row - 4); r <= Math.min(rows - 1, row + 4); r++) {
          for (let c = Math.max(0, column - 4); c <= Math.min(columns - 1, column + 4); c++) {
            if (open.has(r * columns + c)) stack.push(r * columns + c);
          }
        }
      }
      const hue = sumHue / pixels;
      if (pixels >= minPixels) leds.push({ group: number, name: group.name(hue), hue, x: sumX / pixels, y: sumY / pixels, pixels });
    }
  });
  // A small spot of another color at the edge of a much larger light belongs to it
  return leds.filter((led) => !leds.some((other) => led.pixels < other.pixels * 0.3 && Math.hypot(led.x - other.x, led.y - other.y) < 30 + Math.sqrt(other.pixels)));
}

export const HISTORY = 5000; // ms

/** The most frequent name: while two close LEDs take turns, single pictures show a mixture. */
function usualName(samples) {
  const counts = new Map();
  for (const { name } of samples) if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts].reduce((a, b) => (b[1] > a[1] ? b : a), ['', 0])[0];
}

/** Went on again at least twice; pictures in which a steady LED was missed do not count. */
function isBlinking(samples) {
  const starts = samples.filter(({ on }, i) => i && on && !samples[i - 1].on).length;
  return starts >= 2 && samples.filter(({ on }) => !on).length >= samples.length * 0.15;
}

/** How long a blinking LED may be off until it counts as gone: a bit longer than its longest pause so far, in ms. */
function patience(samples) {
  let longest = 0, lastOn = null;
  for (const { time, on } of samples) {
    if (!on) continue;
    if (lastOn !== null) longest = Math.max(longest, time - lastOn);
    lastOn = time;
  }
  return longest * 1.4 + 150;
}

/**
 * How far the picture moved: the shift that brings at least two known LEDs onto LEDs of the same color.
 * Their positions to each other stay the same, so this also works for large jumps.
 */
function findMove(known, leds) {
  let best = null;
  for (const old of known) {
    for (const led of leds) {
      if (led.group !== old.group) continue;
      const x = led.x - old.x, y = led.y - old.y;
      const hits = leds.filter((other) => known.some((one) => one.group === other.group && Math.hypot(other.x - one.x - x, other.y - one.y - y) < 20)).length;
      const length = Math.hypot(x, y);
      if (hits >= 2 && (!best || hits > best.hits || (hits === best.hits && length < best.length))) best = { x, y, hits, length };
    }
  }
  return best;
}

/**
 * Recognizes every LED again while it moves or blinks.
 * motion: how far the picture moved, if known, so that LEDs are found again even if all were off.
 * Also returns blinking LEDs that are off at the moment. samples: [{ time, on }] of the last seconds.
 */
export function createTracker({ maxDistance = 80, keepMs = 10000, minFrames = 3 } = {}) {
  let known = [];
  return (leds, time, motion) => {
    if (motion) {
      for (const old of known) {
        old.x += motion.x;
        old.y += motion.y;
      }
    }
    known = known.filter((old) => time - old.time <= (old.frames >= minFrames ? keepMs : 300));
    const move = findMove(known, leds), reach = move ? 40 : maxDistance;
    const pairs = known.flatMap((old) => leds.filter((led) => led.group === old.group)
      .map((led) => ({ old, led, distance: Math.hypot(led.x - old.x - (move?.x ?? 0), led.y - old.y - (move?.y ?? 0)) })))
      .filter((pair) => pair.distance <= reach).sort((a, b) => a.distance - b.distance);
    const matches = new Map();
    for (const { old, led } of pairs) {
      if (!matches.has(led) && ![...matches.values()].includes(old)) matches.set(led, old);
    }
    // LEDs that are off right now move together with the others
    const seen = [...matches], average = (axis) => seen.reduce((sum, [led, old]) => sum + led[axis] - old[axis], 0) / (seen.length || 1);
    const x = average('x'), y = average('y'), found = new Set(matches.values());
    for (const old of known) {
      if (found.has(old)) continue;
      old.x += x;
      old.y += y;
    }
    for (const led of [...leds].sort((a, b) => a.x - b.x)) {
      let old = matches.get(led);
      if (!old) known.push(old = { frames: 0, samples: [] });
      Object.assign(old, led, { time, frames: old.frames + 1 });
    }
    for (const old of known) {
      old.samples.push({ time, on: old.time === time, name: old.time === time ? old.name : undefined });
      while (time - old.samples[0].time > HISTORY) old.samples.shift();
      old.blinking = isBlinking(old.samples);
      old.label = usualName(old.samples);
    }
    return known.filter((old) => old.time === time || (old.blinking && time - old.time <= patience(old.samples))).sort((a, b) => a.x - b.x);
  };
}
