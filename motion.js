export const REACH = 12; // cells the picture may move between two frames
export const SHIFTS = REACH * 2 + 1;
const MIN_SCORE = 0.6, MIN_LEAD = 0.04;

/**
 * How far the picture moved, from the scores of all shifts that gpu.js measured (-1 to 1, 1 is a perfect match).
 * Returns { x, y } in cells, or null if there is not enough to see.
 */
export function findShift(scores) {
  let best = 0;
  for (let i = 1; i < scores.length; i++) if (scores[i] > scores[best]) best = i;
  const bx = best % SHIFTS, by = (best - bx) / SHIFTS;
  if (scores[best] < MIN_SCORE || bx === 0 || by === 0 || bx === SHIFTS - 1 || by === SHIFTS - 1) return null;
  // Must be clearly better than other places, which it is not along a single straight edge
  for (let i = 0; i < scores.length; i++) {
    const x = i % SHIFTS, y = (i - x) / SHIFTS;
    if (Math.max(Math.abs(x - bx), Math.abs(y - by)) >= 3 && scores[i] > scores[best] - MIN_LEAD) return null;
  }
  // Parts of a cell, from the neighbors
  const fine = (a, b, c) => (a - c) / (2 * (a - 2 * b + c) || 1);
  return {
    x: bx - REACH + fine(scores[best - 1], scores[best], scores[best + 1]),
    y: by - REACH + fine(scores[best - SHIFTS], scores[best], scores[best + SHIFTS]),
  };
}
