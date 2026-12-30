const MIN_SIZE = 24, DOUBLE_TAP = 400; // screen px, ms

/**
 * Lets the user drag a frame over the element; a double tap removes it.
 * toPicture(x, y) turns screen into picture coordinates. isOn() tells whether frames can be drawn.
 * get() gives the frame as { left, top, right, bottom } or null.
 */
export function createFrame(element, { toPicture, isOn, onDrawn, onRemoved }) {
  let frame = null, before = null, start = null, lastTap = 0;
  const remove = () => {
    frame = null;
    onRemoved();
  };
  element.style.touchAction = 'none'; // otherwise the browser scrolls or zooms instead

  element.addEventListener('pointerdown', (event) => {
    if (!isOn() || !event.isPrimary || event.button) return;
    start = event;
    before = frame;
    element.setPointerCapture(event.pointerId);
  });
  element.addEventListener('pointermove', (event) => {
    if (!start || !event.isPrimary) return;
    const isDrag = Math.abs(event.clientX - start.clientX) >= MIN_SIZE && Math.abs(event.clientY - start.clientY) >= MIN_SIZE;
    if (!isDrag) {
      frame = before;
      return;
    }
    const a = toPicture(start.clientX, start.clientY), b = toPicture(event.clientX, event.clientY);
    frame = { left: Math.min(a.x, b.x), top: Math.min(a.y, b.y), right: Math.max(a.x, b.x), bottom: Math.max(a.y, b.y) };
  });
  element.addEventListener('pointerup', (event) => {
    if (!start || !event.isPrimary) return;
    const moved = Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) > 10;
    start = null;
    if (frame !== before) {
      onDrawn();
    } else if (!moved) {
      if (frame && event.timeStamp - lastTap < DOUBLE_TAP) {
        remove();
      }
      lastTap = event.timeStamp;
    }
  });
  element.addEventListener('pointercancel', () => {
    if (start) frame = before;
    start = null;
  });
  return { get: () => (isOn() ? frame : null), remove };
}

/** Darkens everything outside the frame. */
export function drawFrame(context, { left, top, right, bottom }, width, height, size) {
  context.save();
  context.fillStyle = '#0008';
  context.beginPath();
  context.rect(0, 0, width, height);
  context.rect(left, top, right - left, bottom - top);
  context.fill('evenodd');
  context.lineWidth = size / 5;
  context.strokeStyle = '#000';
  context.strokeRect(left, top, right - left, bottom - top);
  context.lineWidth = size / 10;
  context.strokeStyle = '#fff';
  context.strokeRect(left, top, right - left, bottom - top);
  context.restore();
}
