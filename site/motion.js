// The drawings that move: on the home page the lamp that puts itself together while the page scrolls,
// the tiles that put themselves together once, and the whale somebody can crank; on a design's own page the design, to turn and pull apart. All draw what scripts/site_models.py packed, in the
// tones and strokes of nurb.raster, so the still picture and the moving one are the same drawing.

const VERTEX = `#version 300 es
precision highp float; precision highp int;
uniform vec4 place[@N@ * 3]; uniform vec3 right, up, view; uniform vec4 frame; uniform vec2 deep; uniform float grain;
in vec4 point; out vec3 world; flat out int piece;
void main() {
  piece = int(point.w); int at = piece * 3; vec4 p = vec4(point.xyz * grain, 1);
  world = vec3(dot(place[at], p), dot(place[at + 1], p), dot(place[at + 2], p));
  gl_Position = vec4((dot(world, right) - frame.x) * frame.z, (dot(world, up) - frame.y) * frame.w, 1. - 2. * (dot(world, view) - deep.x) / (deep.y - deep.x), 1);
}`;
// One of five tones by where the face looks: front, side, top, a slope up, a slope down.
const FACE = `#version 300 es
precision highp float; precision highp int;
uniform vec3 paint[@N@], view; in vec3 world; flat in int piece; out vec4 color;
void main() {
  vec3 n = normalize(cross(dFdx(world), dFdy(world))); if (dot(n, view) < 0.) n = -n;
  // Between front and side it blends a little, or a flat face turned to 45 degrees flickers between the two.
  float tone = n.z > .85 ? 1. : n.z > .3 ? .94 : n.z < -.3 ? .62 : mix(.74, .88, smoothstep(-.04, .04, -n.y - n.x));
  color = vec4(paint[piece] * tone, 1);
}`;
const EDGE = `#version 300 es
precision highp float; precision highp int;
uniform vec4 place[@N@ * 3]; uniform vec3 paint[@N@], right, up, view; uniform vec4 frame; uniform vec2 deep, pixel; uniform float grain, stroke;
in vec3 from, to; in float of; in vec3 one, two; flat out vec3 ink;
vec3 set(int at, vec4 p) { return vec3(dot(place[at], p), dot(place[at + 1], p), dot(place[at + 2], p)); }
void main() {
  int at = int(of) * 3; ink = paint[int(of)];
  vec3 a = set(at, vec4(from * grain, 1)), b = set(at, vec4(to * grain, 1));
  if (dot(one, one) > .1) {
    bool s = dot(set(at, vec4(one, 0)), view) > .01, t = dot(set(at, vec4(two, 0)), view) > .01;
    if (!(s != t || (s && dot(normalize(one), normalize(two)) < .906))) { gl_Position = vec4(2, 2, 2, 1); return; }
  }
  vec2 p = vec2(dot(a, right), dot(a, up)), q = vec2(dot(b, right), dot(b, up)), way = normalize(q - p + vec2(1e-6, 0));
  float far = float(gl_VertexID >> 1), side = float(gl_VertexID & 1) * 2. - 1.;
  vec2 xy = mix(p - way * stroke * .4, q + way * stroke * .4, far) + vec2(-way.y, way.x) * side * stroke * .5;
  // A stroke lies on its edge, so it is drawn a hair nearer than the faces it parts.
  float z = dot(mix(a, b, far), view) + stroke;
  gl_Position = vec4((xy - frame.xy) * frame.zw, 1. - 2. * (z - deep.x) / (deep.y - deep.x), 1);
}`;
const INK = `#version 300 es
precision highp float; flat in vec3 ink; out vec4 color; void main() { color = vec4(ink, 1); }`;

/** A canvas over `box` that draws the model at `url`, `room` of the box's size wider on every side. */
async function drawing(box, url, room = 0) {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(url);
  const data = await new Response(answer.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const long = new DataView(data).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, long)));
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { position: 'absolute', left: `${-room * 100}%`, top: `${-room * 100}%`, width: `${100 + room * 200}%`, height: `${100 + room * 200}%`, maxWidth: 'none', visibility: 'hidden', pointerEvents: 'none' });
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' });
  if (!gl) throw new Error('no WebGL 2');

  const count = head.pieces.length;
  const program = (vertex, fragment) => {
    const p = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, text.replaceAll('@N@', count));
      gl.compileShader(shader);
      gl.attachShader(p, shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const at = {};
    for (const name of ['place', 'paint', 'right', 'up', 'view', 'frame', 'deep', 'pixel', 'grain', 'stroke']) at[name] = gl.getUniformLocation(p, name);
    return { p, at };
  };
  const faces = program(VERTEX, FACE), edges = program(EDGE, INK);

  let offset = 4 + long;
  const slice = (bytes) => { const part = new Uint8Array(data, offset, bytes); offset += bytes + (-bytes & 3); return part; };
  const buffer = (kind, bytes) => { gl.bindBuffer(kind, gl.createBuffer()); gl.bufferData(kind, bytes, gl.STATIC_DRAW); };
  const attribute = (p, name, size, type, normal, stride, start, each) => {
    const at = gl.getAttribLocation(p, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, type, normal, stride, start);
    if (each) gl.vertexAttribDivisor(at, 1);
  };
  const solid = gl.createVertexArray(), lines = gl.createVertexArray();
  gl.bindVertexArray(solid);
  buffer(gl.ARRAY_BUFFER, slice(head.points * 8));
  attribute(faces.p, 'point', 4, gl.SHORT, false, 8, 0);
  buffer(gl.ELEMENT_ARRAY_BUFFER, slice(head.faces * 3 * (head.wide ? 4 : 2)));
  gl.bindVertexArray(lines);
  buffer(gl.ARRAY_BUFFER, slice(head.edges * 20));
  attribute(edges.p, 'from', 3, gl.SHORT, false, 20, 0, true);
  attribute(edges.p, 'to', 3, gl.SHORT, false, 20, 6, true);
  attribute(edges.p, 'of', 1, gl.SHORT, false, 20, 12, true);
  attribute(edges.p, 'one', 3, gl.BYTE, true, 20, 14, true);
  attribute(edges.p, 'two', 3, gl.BYTE, true, 20, 17, true);

  const dark = matchMedia('(prefers-color-scheme: dark)');
  const place = new Float32Array(count * 12);
  const flat = (name) => new Float32Array(head.pieces.flatMap((piece) => piece[name].map((c) => c / 255)));
  const paints = [[flat('light'), flat('edge')], [flat('dark'), flat('darkEdge')]];
  box.append(canvas);

  /** Draws with `rows(piece, index)`, three rows of a matrix that puts each piece in its place, inside `frame`. */
  function draw(rows, [x0, y0, x1, y1] = head.box) {
    const ratio = Math.min(devicePixelRatio, 3);
    const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    head.pieces.forEach((piece, i) => place.set(rows(piece, i), i * 12));
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const wide = 1 + 2 * room;
    const paint = paints[dark.matches ? 1 : 0];
    for (const [{ p, at }, tones] of [[faces, paint[0]], [edges, paint[1]]]) {
      gl.useProgram(p);
      gl.uniform4fv(at.place, place);
      gl.uniform3fv(at.paint, tones);
      gl.uniform3fv(at.right, head.right); gl.uniform3fv(at.up, head.up); gl.uniform3fv(at.view, head.view);
      gl.uniform4f(at.frame, (x0 + x1) / 2, (y0 + y1) / 2, 2 / ((x1 - x0) * wide), 2 / ((y1 - y0) * wide));
      gl.uniform2fv(at.deep, head.deep);
      gl.uniform1f(at.grain, head.step);
      // Never thinner than a pixel, or a small drawing on a plain screen loses its lines.
      gl.uniform1f(at.stroke, Math.max(head.stroke, (x1 - x0) * wide / w));
    }
    gl.useProgram(faces.p); gl.bindVertexArray(solid);
    gl.drawElements(gl.TRIANGLES, head.faces * 3, head.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
    gl.useProgram(edges.p); gl.bindVertexArray(lines);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, head.edges);
  }
  /** Shows the moving drawing in place of the picture, or the picture again. */
  const picture = box.querySelector('picture');
  const show = (on) => { canvas.style.visibility = on ? 'visible' : 'hidden'; picture.style.visibility = on ? 'hidden' : ''; };
  let lost = false;
  canvas.addEventListener('webglcontextlost', () => { lost = true; show(false); });
  return { head, canvas, draw: (rows, frame) => { if (!lost) { draw(rows, frame); show(true); } }, rest: () => show(false), dark };
}

/** The lamp: apart at the top of the page, together by the time it scrolls away. */
export async function lamp(box) {
  const { draw, rest, dark } = await drawing(box, 'models/lamp.model');
  const scene = box.closest('.scene');
  let from = 0, over = 1, drawn = -1, waiting = false;
  const measure = () => {
    const { top, height } = box.getBoundingClientRect();
    // Nothing moves before the middle of the lamp is above the middle of the window.
    from = Math.max(0, top + scrollY + height / 2 - innerHeight * .55);
    over = height * .38;
    drawn = -1;
  };
  const step = () => {
    waiting = false;
    const done = Math.min(1, Math.max(0, (scrollY - from) / over));
    if (done === drawn) return;
    drawn = done;
    scene.style.setProperty('--labels', Math.max(0, 1 - done * 4));
    if (!done) return rest();
    const left = 1 - done;
    draw(({ apart: [x, y, z] }) => [1, 0, 0, x * left, 0, 1, 0, y * left, 0, 0, 1, z * left]);
  };
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(step); } };
  measure(); ask();
  addEventListener('scroll', ask, { passive: true });
  new ResizeObserver(() => { measure(); ask(); }).observe(document.documentElement);
  dark.addEventListener('change', () => { drawn = -1; ask(); });
}

/** The tiles: apart until they are in view, then they close up and each thing drops onto them, once. After that the picture is back. */
export async function tiles(box) {
  const LAST = 3400, FALL = .16, WALL = .06;
  const { canvas, draw, rest, dark } = await drawing(box, 'models/tiles.model', WALL);
  const seen = box.getBoundingClientRect();
  // Somebody who is already looking at the finished set keeps it.
  if (seen.top < innerHeight && seen.bottom > 0) return;
  // The words about the headphone stand come with it.
  const words = box.nextElementSibling;
  let since = 0;
  const show = (now) => {
    const at = since ? (now - since) / LAST : 0;
    if (at >= 1) {
      // The still picture is the same drawing, but for a few fine lines, so one fades into the other.
      box.querySelector('picture').style.visibility = '';
      canvas.animate({ opacity: [1, 0] }, 250).finished.then(rest, rest);
      return;
    }
    words.style.opacity = at < .78 ? 0 : '';
    draw(({ apart: [x, y, z], moves: start }) => {
      const left = (1 - Math.min(1, Math.max(0, (at - start) / (start ? FALL : .2)))) ** 3;
      return [1, 0, 0, x * left, 0, 1, 0, y * left, 0, 0, 1, z * left];
    });
    if (since) requestAnimationFrame(show);
  };
  show();
  const again = () => { if (!since) show(); };
  dark.addEventListener('change', again);
  new ResizeObserver(again).observe(box);
  new IntersectionObserver((all, watch) => {
    if (!all.some((one) => one.isIntersecting)) return;
    watch.disconnect();
    requestAnimationFrame((now) => { since = now; show(now); });
  }, { threshold: .45 }).observe(box);
}

/** The whale: turns while somebody drags the crank or holds it down, and rests where they let go. */
export async function whale(box) {
  // The numbers of the design: rows of shafts, the crank, the followers, and where the waves hinge.
  const ROW = 64, AXLE = 55, CRANK = 37, START = 60, ROOM = .08;
  const { head, draw, dark } = await drawing(box, 'models/whale.model', ROOM);
  const { sin, cos, asin, atan2, hypot, PI } = Math, rad = PI / 180;
  const still = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  const lift = (z, y = 0) => [1, 0, 0, 0, 0, 1, 0, y, 0, 0, 1, z];
  const rise = (i, turn) => 6 * sin((i * 120 - turn) * rad);
  const tilt = (i, turn) => { const out = [56, 38, 96][i] + 62, r = 17 - rise(i, turn); return asin(17 / hypot(out, r)) - atan2(r, out); };
  const moves = {
    shaft(turn, row, way) {
      const a = way * (turn - START) * rad, c = cos(a), s = sin(a), y = row * ROW;
      return [1, 0, 0, 0, 0, c, -s, y - c * y + s * AXLE, 0, s, c, AXLE - s * y - c * AXLE];
    },
    knob: (turn) => lift(CRANK * (sin(turn * rad) - sin(START * rad)), CRANK * (cos(turn * rad) - cos(START * rad))),
    swim: (turn) => lift(15 * (sin(turn * rad) - sin(START * rad))),
    rise: (turn, i) => lift(rise(i, turn) - rise(i, START)),
    rock(turn, i) {
      const a = tilt(i, START) - tilt(i, turn), c = cos(a), s = sin(a);
      return [c, 0, s, -62 + 62 * c - 157 * s, 0, 1, 0, 0, -s, 0, c, 157 - 62 * s - 157 * c];
    },
  };
  let turn = START, asked = false;
  const paint = () => {
    asked = false;
    draw(({ moves: way }) => {
      if (!way) return still;
      const [name, ...numbers] = way.split(' ');
      return moves[name](turn, ...numbers.map(Number));
    });
  };
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(paint); } };

  // A button over the crank, as big as its turn, so it can be dragged, held down, or turned with the keyboard.
  const { right, up, box: [x0, y0, x1, y1] } = head;
  const seen = (x, y, z) => [(x * right[0] + y * right[1] + z * right[2] - x0) / (x1 - x0), 1 - (x * up[0] + y * up[1] + z * up[2] - y0) / (y1 - y0)];
  const crank = Object.assign(document.createElement('button'), { type: 'button', className: 'crank', title: 'Turn the crank' });
  crank.setAttribute('aria-label', 'Turn the crank: hold it down, drag it, or use the arrow keys');
  const [cx, cy] = seen(182, 0, AXLE);
  Object.assign(crank.style, { left: `${cx * 100}%`, top: `${cy * 100}%` });
  box.append(crank);

  const angle = (e) => {
    const area = box.getBoundingClientRect(), w = x1 - x0, h = y1 - y0;
    const x = ((e.clientX - area.left) / area.width - cx) * w, y = -((e.clientY - area.top) / area.height - cy) * h;
    const by = right[1] * up[2] - right[2] * up[1];
    return atan2((right[1] * y - up[1] * x) / by, (up[2] * x - right[2] * y) / by) / rad;
  };
  let held = 0, last = null, before = 0;
  const spin = (now) => {
    if (!held) return;
    if (held === 1) { turn += Math.min(50, now - before) * .15; ask(); }
    before = now;
    requestAnimationFrame(spin);
  };
  const hold = () => { if (held) return; held = 1; before = performance.now(); requestAnimationFrame(spin); };
  crank.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    crank.setPointerCapture(e.pointerId);
    last = angle(e); hold();
  });
  crank.addEventListener('pointermove', (e) => {
    if (last === null) return;
    const now = angle(e), by = ((now - last + 540) % 360) - 180;
    if (held === 1 && Math.abs(by) < 6) return;
    // From the first real drag on, the hand has the crank.
    if (held === 1) { held = 2; last = now; return; }
    turn += by; last = now; ask();
  });
  const drop = () => { held = 0; last = null; };
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture', 'keyup', 'blur']) crank.addEventListener(end, drop);
  crank.addEventListener('contextmenu', (e) => e.preventDefault());
  crank.addEventListener('keydown', (e) => {
    const way = { ArrowRight: 6, ArrowUp: 6, ArrowLeft: -6, ArrowDown: -6 }[e.key];
    if (way) { e.preventDefault(); turn += way; ask(); }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hold(); }
  });
  dark.addEventListener('change', () => { if (turn !== START) ask(); });
  new ResizeObserver(() => { if (turn !== START) ask(); }).observe(box);
}

/** A design on its own page: dragged to turn it, and pulled apart with a slider. `stage` holds the picture and the slider. */
export async function turntable(stage, slider) {
  const ROOM = .3;
  const box = stage.querySelector('.lamp');
  const { head, draw, dark } = await drawing(box, '/models/desk-lamp.model', ROOM);
  const [mx, my] = head.middle, rad = Math.PI / 180;
  let turn = 0, asked = false, moved = false;
  const { right, up, box: [x0, y0, x1, y1] } = head;
  const pose = (apart) => {
    const c = Math.cos(turn * rad), s = Math.sin(turn * rad);
    return ({ apart: [x, y, z], moves: way }) => {
      // The cable is only drawn while the lamp is whole.
      if (way === 'cable' && apart) return [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1e5];
      const px = x * apart - mx, py = y * apart - my;
      return [c, -s, 0, c * px - s * py + mx, s, c, 0, s * px + c * py + my, 0, 0, 1, z * apart];
    };
  };
  /** What the design takes up on the screen in this pose: left, bottom, right, top. */
  const taken = (rows) => {
    const all = [Infinity, Infinity, -Infinity, -Infinity];
    for (const piece of head.pieces) {
      if (piece.moves === 'cable') continue;
      const m = rows(piece), [low, high] = piece.reach;
      for (let i = 0; i < 8; i++) {
        const p = [i & 1 ? high[0] : low[0], i & 2 ? high[1] : low[1], i & 4 ? high[2] : low[2], 1];
        const at = [0, 4, 8].map((k) => m[k] * p[0] + m[k + 1] * p[1] + m[k + 2] * p[2] + m[k + 3]);
        const x = at[0] * right[0] + at[1] * right[1] + at[2] * right[2], y = at[0] * up[0] + at[1] * up[1] + at[2] * up[2];
        all[0] = Math.min(all[0], x); all[1] = Math.min(all[1], y); all[2] = Math.max(all[2], x); all[3] = Math.max(all[3], y);
      }
    }
    return all;
  };
  const paint = () => {
    asked = false;
    const apart = slider.value / 100, rows = pose(apart);
    // It starts exactly where the picture has it. Turned or pulled apart it moves to the middle, and gets smaller only when it has to.
    const away = Math.min(1, apart * 4 + Math.abs(turn) / 30);
    const mid = (from, to) => from + away * (to - from);
    const [a, b, c, d] = taken(rows).map((edge, i) => mid(head.box[i], edge));
    const wide = box.offsetWidth, high = box.offsetHeight, tall = stage.clientHeight - 84;
    const scale = Math.min(wide / (x1 - x0), (stage.clientWidth - 40) / (c - a), (tall - 24) / (d - b));
    const left = mid(box.offsetLeft, stage.clientWidth / 2 - (c - a) / 2 * scale), top = mid(box.offsetTop, 12 + tall / 2 - (d - b) / 2 * scale);
    const fx = a - (left - box.offsetLeft) / scale, fy = d + (top - box.offsetTop) / scale;
    draw(rows, [fx, fy - high / scale, fx + wide / scale, fy]);
  };
  const ask = () => { moved = true; if (!asked) { asked = true; requestAnimationFrame(paint); } };

  slider.addEventListener('input', ask);
  let last = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('.pull')) return;
    last = e.clientX;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (last === null) return;
    turn += (e.clientX - last) * .5; last = e.clientX; ask();
  });
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(end, () => { last = null; say(); });
  // The same with the keyboard.
  const knob = Object.assign(box, { tabIndex: 0 });
  knob.setAttribute('role', 'slider');
  knob.setAttribute('aria-label', 'Turn the design');
  const say = () => knob.setAttribute('aria-valuenow', Math.round(((turn % 360) + 360) % 360));
  knob.setAttribute('aria-valuemin', 0); knob.setAttribute('aria-valuemax', 359); say();
  knob.addEventListener('keydown', (e) => {
    const way = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10 }[e.key];
    if (way) { e.preventDefault(); turn += way; say(); ask(); }
  });
  dark.addEventListener('change', () => { if (moved) ask(); });
  new ResizeObserver(() => { if (moved) ask(); }).observe(stage);
  stage.classList.add('live');
}
