import { CELL, GROUPS } from './leds.js';
import { REACH, SHIFTS, findShift } from './motion.js';

const LAYERS = GROUPS.length + 1; // the last one is a coarse gray picture to measure motion

const VERTEX = `#version 300 es
void main() { // one triangle that covers everything
  gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0, 0.0, 1.0);
}`;

// Each output pixel sums up one cell of the picture for one color group; the groups are stacked
const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uPicture;
uniform vec2 uSize; // of the picture in px
uniform int uRows;
uniform bool uMirrored;
uniform vec2 uGroups[${GROUPS.length}]; // lowest and highest hue
out vec4 result; // number of pixels, mean x and y inside the cell, mean hue inside the group
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  int layer = p.y / uRows;
  bool gray = layer == ${GROUPS.length};
  vec2 group = gray ? vec2(0.0) : uGroups[layer], corner = vec2(p.x, p.y % uRows) * ${CELL}.0;
  float count = 0.0;
  vec3 sum = vec3(0.0);
  for (int y = 0; y < ${CELL}; y++) {
    for (int x = 0; x < ${CELL}; x++) {
      vec2 at = corner + vec2(x, y) + 0.5;
      if (at.x > uSize.x || at.y > uSize.y) continue;
      vec2 uv = at / uSize;
      if (uMirrored) uv.x = 1.0 - uv.x;
      vec3 c = textureLod(uPicture, uv, 0.0).rgb;
      if (gray) {
        count++;
        sum.x += (c.r + c.g + c.b) / 3.0;
        continue;
      }
      float high = max(c.r, max(c.g, c.b)), low = min(c.r, min(c.g, c.b));
      // Very bright and colored, or darker but with a pure color, which hardly anything but a light has.
      // Skin and wood in the dark are rather pure, too, so red to yellow needs more light
      float pure = high == c.r ? 120.0 : 60.0;
      // In between, the brighter it is, the paler it may be: yellow LEDs are often neither very bright nor very pure
      float pale = high >= 200.0 / 255.0 ? 0.5 : mix(0.12, 0.3, clamp((high * 255.0 - 120.0) / 80.0, 0.0, 1.0));
      if (high < pure / 255.0 || low > high * pale) continue;
      float hue = 60.0 * (high == c.r ? (c.g - c.b) / (high - low) : high == c.g ? (c.b - c.r) / (high - low) + 2.0 : (c.r - c.g) / (high - low) + 4.0);
      if (hue >= 330.0) hue -= 360.0;
      if (hue < group.x || hue >= group.y) continue;
      count++;
      sum += vec3(x, y, (hue - group.x) / (group.y - group.x));
    }
  }
  if (gray) { // 16 bits, because dark pictures have little contrast
    float value = sum.x / count * 255.0;
    result = vec4(floor(value) / 255.0, fract(value), 0.0, 1.0);
    return;
  }
  result = count == 0.0 ? vec4(0.0) : vec4(count / 255.0, sum.xy / count / ${CELL}.0, sum.z / count);
}`;

const MAX_LEDS = 16;

// Edges of the gray picture; they hardly depend on the brightness. All zero: near an LED, whose light changes by itself
const EDGES = `#version 300 es
precision highp float;
uniform sampler2D uCells;
uniform int uRows, uCount;
uniform vec2 uLeds[${MAX_LEDS}]; // in cells
out vec4 result;
float gray(ivec2 p) {
  vec2 v = texelFetch(uCells, p + ivec2(0, uRows * ${GROUPS.length}), 0).rg;
  return v.r * 255.0 + v.g;
}
vec2 pack(float v) { // -256 to 256 in 16 bits
  float n = floor((v + 256.0) / 512.0 * 65535.0 + 0.5);
  return vec2(floor(n / 256.0), mod(n, 256.0)) / 255.0;
}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  result = vec4(0.0);
  if (p.x < 1 || p.y < 1 || p.x >= textureSize(uCells, 0).x - 1 || p.y >= uRows - 1) return;
  for (int i = 0; i < uCount; i++) if (distance(uLeds[i], vec2(p)) < 7.0) return;
  result = vec4(pack(gray(p + ivec2(1, 0)) - gray(p - ivec2(1, 0))), pack(gray(p + ivec2(0, 1)) - gray(p - ivec2(0, 1))));
}`;

// Each output pixel is one possible shift: how well do the edges of the last picture fit onto this one?
const MATCH = `#version 300 es
precision highp float;
uniform sampler2D uBefore, uNow;
out vec4 result;
vec2 unpack(vec4 v) {
  v = floor(v * 255.0 + 0.5);
  return (v.rb * 256.0 + v.ga) / 65535.0 * 512.0 - 256.0;
}
void main() {
  ivec2 size = textureSize(uBefore, 0), shift = ivec2(gl_FragCoord.xy) - ${REACH};
  float both = 0.0, first = 0.0, second = 0.0, total = 0.0, count = 0.0;
  for (int y = 1; y < size.y - 1; y++) {
    for (int x = 1; x < size.x - 1; x++) {
      vec4 packed = texelFetch(uBefore, ivec2(x, y), 0);
      if (packed == vec4(0.0)) continue;
      vec2 a = unpack(packed);
      if (dot(a, a) < 3.0) continue; // mostly noise of the camera
      total++;
      ivec2 q = ivec2(x, y) + shift;
      if (q.x < 1 || q.y < 1 || q.x >= size.x - 1 || q.y >= size.y - 1) continue;
      packed = texelFetch(uNow, q, 0);
      if (packed == vec4(0.0)) continue;
      vec2 b = unpack(packed);
      both += dot(a, b);
      first += dot(a, a);
      second += dot(b, b);
      count++;
    }
  }
  float score = total >= 60.0 && count * 2.0 >= total && second > 0.0 ? both / sqrt(first * second) : -1.0;
  float n = floor(clamp(score * 0.5 + 0.5, 0.0, 1.0) * 65535.0);
  result = vec4(floor(n / 256.0) / 255.0, mod(n, 256.0) / 255.0, 0.0, 1.0);
}`;

/** Lets the GPU look at every pixel; only one small number block per cell comes back. */
export function createGpu() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false });
  if (!gl) throw new Error('this browser has no WebGL2');
  // Phones may take the GPU away while the page is in the background
  canvas.addEventListener('webglcontextlost', () => location.reload());

  const createProgram = (fragment) => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    return { program, uniform: (name) => gl.getUniformLocation(program, name) };
  };
  const match = createProgram(MATCH);
  gl.uniform1i(match.uniform('uNow'), 1);
  const edges = createProgram(EDGES), uEdgeRows = edges.uniform('uRows'), uCount = edges.uniform('uCount'), uLeds = edges.uniform('uLeds');
  const { program, uniform } = createProgram(FRAGMENT);
  gl.uniform2fv(uniform('uGroups'), GROUPS.flatMap(({ from, to }) => [from, to]));
  const uSize = uniform('uSize'), uRows = uniform('uRows'), uMirrored = uniform('uMirrored');

  const texture = (filter) => {
    const created = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, created);
    for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, name, filter);
    for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE);
    return created;
  };
  const picture = texture(gl.LINEAR);
  /** Texture that can be drawn into. */
  const createTarget = () => ({ texture: texture(gl.NEAREST), framebuffer: gl.createFramebuffer(), width: 0, height: 0 });
  const drawInto = (target, width, height) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.viewport(0, 0, width, height);
    if (target.width === width && target.height === height) return;
    Object.assign(target, { width, height });
    gl.bindTexture(gl.TEXTURE_2D, target.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
  };
  const cellTarget = createTarget(), matchTarget = createTarget(), buffer = gl.createBuffer();
  let before = createTarget(), now = createTarget(), beforeTime = -Infinity, busy = false;

  /** Compares the edges with the last picture; false if there is none. */
  function drawMotion(columns, rows, leds) {
    gl.useProgram(edges.program);
    drawInto(now, columns, rows);
    gl.bindTexture(gl.TEXTURE_2D, cellTarget.texture);
    gl.uniform1i(uEdgeRows, rows);
    const near = leds.slice(0, MAX_LEDS);
    gl.uniform1i(uCount, near.length);
    if (near.length) gl.uniform2fv(uLeds, near.flatMap(({ x, y }) => [x / CELL, y / CELL]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // After a pause the last picture is too old
    const time = performance.now(), usable = time - beforeTime < 500 && before.width === columns && before.height === rows;
    if (usable) {
      gl.useProgram(match.program);
      drawInto(matchTarget, SHIFTS, SHIFTS);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, now.texture);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, before.texture);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    [before, now, beforeTime] = [now, before, time];
    return usable;
  }

  /**
   * Calls done({ cells, columns, rows, motion }) as soon as the GPU is ready; skips the picture if it still works on the last one.
   * Returns false if it was skipped.
   * leds: the known ones, to measure how far the picture moved around them; null to leave that out.
   */
  return function analyze(source, width, height, mirrored, leds, done) {
    if (busy) return false;
    busy = true;
    const columns = Math.ceil(width / CELL), rows = Math.ceil(height / CELL);
    gl.useProgram(program);
    drawInto(cellTarget, columns, rows * LAYERS);
    gl.uniform2f(uSize, width, height);
    gl.uniform1i(uRows, rows);
    gl.uniform1i(uMirrored, mirrored ? 1 : 0);
    gl.bindTexture(gl.TEXTURE_2D, picture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Copy without waiting, and fetch it when it is there
    const cells = new Uint8Array(columns * rows * LAYERS * 4), shifts = new Uint8Array(SHIFTS * SHIFTS * 4);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
    gl.bufferData(gl.PIXEL_PACK_BUFFER, cells.length + shifts.length, gl.STREAM_READ);
    gl.readPixels(0, 0, columns, rows * LAYERS, gl.RGBA, gl.UNSIGNED_BYTE, 0);
    const moving = Boolean(leds) && drawMotion(columns, rows, leds);
    if (moving) gl.readPixels(0, 0, SHIFTS, SHIFTS, gl.RGBA, gl.UNSIGNED_BYTE, cells.length);
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const check = () => {
      if (gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED) return setTimeout(check, 2);
      gl.deleteSync(sync);
      gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, cells);
      let motion = null;
      if (moving) {
        gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, cells.length, shifts);
        motion = findShift(Float32Array.from({ length: SHIFTS * SHIFTS }, (_, i) => (shifts[i * 4] * 256 + shifts[i * 4 + 1]) / 65535 * 2 - 1));
        if (motion) motion = { x: motion.x * CELL, y: motion.y * CELL };
      }
      busy = false;
      done({ cells, columns, rows, motion });
    };
    setTimeout(check, 2);
    return true;
  };
}
