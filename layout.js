/** Does the line from (x1, y1) to (x2, y2) touch the box? */
function lineHitsBox({ x1, y1, x2, y2 }, box, gap) {
  let from = 0, to = 1;
  for (const [start, delta, low, high] of [[x1, x2 - x1, box.left - gap, box.left + box.width + gap], [y1, y2 - y1, box.top - gap, box.top + box.height + gap]]) {
    if (!delta) {
      if (start < low || start > high) return false;
      continue;
    }
    const a = (low - start) / delta, b = (high - start) / delta;
    from = Math.max(from, Math.min(a, b));
    to = Math.min(to, Math.max(a, b));
  }
  return from <= to;
}

function linesCross(a, b) {
  const side = (l, x, y) => Math.sign((l.x2 - l.x1) * (y - l.y1) - (l.y2 - l.y1) * (x - l.x1));
  return side(a, b.x1, b.y1) !== side(a, b.x2, b.y2) && side(b, a.x1, a.y1) !== side(b, a.x2, a.y2);
}

/**
 * Finds a free place for every label. leds: [{ x, y, textWidth, chartWidth }], chartWidth is 0 without a chart.
 * area: where labels may be, { left, top, right, bottom }.
 * The word is centered below the LED if possible, the chart is right of it or, if that does not fit, left of it.
 * Neither labels nor arrows cover each other or other LEDs.
 * Sets arrow { x1, y1, x2, y2 }, left, top, width, height and chartLeft (true if the chart is left of the word) on each LED.
 */
export function placeLabels(leds, area, size) {
  const h = size * 1.4, gap = size * 0.2, padding = size * 0.3, placed = [];
  const hits = (a, b) => a.left < b.left + b.width + gap && b.left < a.left + a.width + gap && a.top < b.top + b.height + gap && b.top < a.top + a.height + gap;
  // Labels must not cover any LED
  const lights = leds.map(({ x, y }) => ({ left: x - size * 0.5, top: y - size * 0.5, width: size, height: size }));

  for (const led of leds) {
    const word = led.textWidth + padding * 2, chart = led.chartWidth && led.chartWidth + size * 0.5;
    const places = [];
    for (let row = 0; row < 12; row++) {
      for (const top of [led.y + size * 2.2 + row * (h + gap), led.y - size * 2.2 - h - row * (h + gap)]) {
        for (const shift of [0, 0.5, -0.5, 1, -1]) {
          for (const chartLeft of chart ? [false, true] : [false]) {
            const left = led.x - word / 2 + shift * word - (chartLeft ? chart : 0);
            const wordLeft = left + (chartLeft ? chart : 0);
            // The arrow starts at the word and ends shortly before the LED
            const x1 = Math.max(wordLeft + padding, Math.min(led.x, wordLeft + word - padding)), y1 = top < led.y ? top + h : top;
            const keep = 1 - size * 0.7 / Math.hypot(led.x - x1, led.y - y1);
            const arrow = { x1, y1, x2: x1 + (led.x - x1) * keep, y2: y1 + (led.y - y1) * keep };
            places.push({ left, top, width: word + chart, height: h, chartLeft, arrow });
          }
        }
      }
    }
    const free = (place) => place.left >= area.left && place.left + place.width <= area.right && place.top >= area.top && place.top + h <= area.bottom
      && ![...placed, ...lights].some((other) => hits(place, other))
      && !lights.some((light, i) => leds[i] !== led && lineHitsBox(place.arrow, light, gap))
      && !placed.some((other) => lineHitsBox(place.arrow, other, size * 0.35) || lineHitsBox(other.arrow, place, size * 0.35) || linesCross(place.arrow, other.arrow));
    // The same place as in the last picture, or labels would jump back and forth
    const last = led.place >= 0 && led.place < places.length && free(places[led.place]) ? led.place : -1;
    led.place = last >= 0 ? last : places.findIndex(free);
    if (led.place < 0) { // no space at all
      led.hidden = true;
      continue;
    }
    led.hidden = false;
    Object.assign(led, places[led.place]);
    placed.push(places[led.place]);
  }
  return leds;
}
