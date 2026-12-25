import { useEffect, useRef } from 'react';

/** The threads behind the header: one ribbon, twisted, drawn as fine strands.
    The graphics card works out every point, so a frame costs the page three
    numbers and one draw call. scripts/generate-images.mjs repeats the shape for
    the social card; change both together. */
const STRANDS = 84;
const STEPS = 200;

const VERTEX = `
  attribute vec3 at; // strand, position along it, side of the line
  uniform vec2 size;
  uniform vec3 pointer;
  uniform float phase;
  uniform float drift; // seconds, eased in from zero
  uniform float glint; // where the travelling light is, right to left
  uniform float line; // where it leaves the threads for the history below
  uniform mediump float thickness; // must match the fragment shader, or linking fails
  varying float side;
  varying float alpha;

  float strand(float t, float x) {
    float spine = 0.6 - 0.34 * x + 0.13 * sin(x * 5.2 + 0.5)
      + 0.028 * (sin(x * 3.6 - drift * 0.22) - sin(x * 3.6));
    float width = 0.34 + 0.24 * sin(x * 3.4 + 0.2);
    float twist = cos(x * 5.4 + phase + t * 1.25 + 0.55 * sin(drift * 0.16));
    float ripple = 0.035 * sin(x * 9.0 + t * 3.2 + phase * 1.6 - drift * 0.3);
    return (spine + (t - 0.5) * width * twist + ripple) * size.y;
  }

  // Strands lean away from the cursor.
  float bent(float t, float x) {
    float y = strand(t, x);
    vec2 d = vec2(x * size.x, y) - pointer.xy;
    float near = exp(-dot(d, d) / 57800.0);
    float lean = clamp(d.y / 40.0, -3.0, 3.0);
    return y + lean / sqrt(1.0 + lean * lean) * near * 46.0 * pointer.z;
  }

  void main() {
    float t = at.x;
    float x = at.y;
    float y = bent(t, x);
    float slope = (bent(t, x + 0.002) - y) / (0.002 * size.x);
    // Half a pixel of feather on each side keeps the lines smooth.
    float reach = thickness * 0.5 + 0.5;
    y += at.z * reach * sqrt(1.0 + slope * slope);
    side = at.z * reach;

    // Soft at the ribbon's own edges, behind the name, and at the bottom.
    float down = y / size.y;
    alpha = (0.25 + 0.75 * pow(max(sin(3.14159 * t), 0.0), 0.8))
      * mix(0.3, 1.0, clamp(x / 0.62, 0.0, 1.0))
      * (1.0 - clamp((down - 0.55) / 0.45, 0.0, 1.0));
    // Threads on the near side of the twist catch a soft sheen and those on the
    // far side recede, so the ribbon has depth and turns in the light.
    float turn = x * 5.4 + phase + t * 1.25 + 0.55 * sin(drift * 0.16);
    float sheen = max(0.6 * sin(turn) + 0.8 * cos(turn - 0.85), 0.0);
    alpha *= (0.77 + 0.23 * sin(turn)) * (0.9 + 0.35 * sheen * sheen);

    // The light runs along some threads more than others, each a little early or
    // late, and leaves a longer trail behind than ahead.
    float pick = fract(sin(t * 913.7) * 43758.5);
    float away = x - glint - 0.09 * sin(t * 21.0);
    float glow = exp(-away * away / (away > 0.0 ? 0.009 : 0.0012))
      * smoothstep(line - 0.08, line + 0.04, x);
    alpha *= 1.0 + 2.4 * pick * pick * glow;
    gl_Position = vec4(x * 2.0 - 1.0, 1.0 - down * 2.0, 0.0, 1.0);
  }
`;

const FRAGMENT = `
  precision mediump float;
  uniform vec4 color;
  uniform float thickness;
  varying float side;
  varying float alpha;

  void main() {
    float cover = clamp(thickness * 0.5 + 0.5 - abs(side), 0.0, 1.0);
    float a = min(color.a * alpha, 1.0) * cover;
    gl_FragColor = vec4(color.rgb * a, a);
  }
`;

const FURLED = -1.15;
const UNFURL_MS = 2200;
const REACH = 170;

/** The light crosses from the right edge to the line through the history, where
    the CSS animation `glint` carries it on. Times in ms; CROSS_AT + CROSS_MS
    meets the delay there. */
const GLINT_EVERY = 14000;
const CROSS_AT = 2000;
const CROSS_MS = 2700;
const DARK = 9;

/** Two triangles per step, joined into one strip by repeating the end points. */
function buildStrip() {
  const points: number[] = [];
  for (let i = 0; i < STRANDS; i++) {
    const t = i / (STRANDS - 1);
    points.push(t, 0, -1);
    for (let s = 0; s <= STEPS; s++) points.push(t, s / STEPS, -1, t, s / STEPS, 1);
    points.push(t, 1, 1);
  }
  return new Float32Array(points);
}

function buildProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** Unfurls on load, then sways slowly and leans away from the cursor. Motion is
    timed by the clock, so it looks the same at any refresh rate. It stops while
    scrolled out of view, and holds still for readers who ask for less motion.
    Without WebGL the page simply has no ribbon. */
export function Ribbon() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl', { antialias: false });
    const program = gl && buildProgram(gl);
    if (!canvas || !gl || !program) return;

    const strip = buildStrip();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, strip, gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'at');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const size = uniform('size');
    const cursor = uniform('pointer');
    const phase = uniform('phase');
    const drift = uniform('drift');
    const glint = uniform('glint');
    const line = uniform('line');
    const thickness = uniform('thickness');
    const color = uniform('color');

    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const theme = matchMedia('(prefers-color-scheme: dark)');
    const pointer = { x: 0, y: 0, push: 0, toX: 0, toY: 0, toPush: 0 };
    let rgba = [0, 0, 0, 0];
    let started = 0;
    let last = 0;
    let frame = 0;
    let swayed = 0;
    let onScreen = true;
    let run: Animation | undefined;
    let lineAt = 0;

    const draw = (time: number) => {
      frame = 0;
      started ||= time;
      // After a rest, count one ordinary frame and not the whole pause.
      const elapsed = Math.min(time - last, 50);
      last = time;
      const progress = calm ? 1 : Math.min(1, (time - started) / UNFURL_MS);
      const eased = 1 - (1 - progress) ** 4;
      const follow = 1 - Math.exp(-elapsed / 130);
      pointer.x += (pointer.toX - pointer.x) * follow;
      pointer.y += (pointer.toY - pointer.y) * follow;
      pointer.push += (pointer.toPush - pointer.push) * (1 - Math.exp(-elapsed / 200));

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3f(cursor, pointer.x, pointer.y, pointer.push);
      if (!calm) swayed += (elapsed / 1000) * eased;
      gl.uniform1f(phase, FURLED * (1 - eased));
      gl.uniform1f(drift, swayed);
      // No start time until the browser has drawn the line once, which waits in
      // a background tab.
      const beat = run?.startTime == null ? 0 : time - Number(run.startTime) - CROSS_AT;
      const crossed = (beat % GLINT_EVERY) / CROSS_MS;
      const lit = !calm && beat > 0 && crossed < 1.15;
      gl.uniform1f(glint, lit ? 1.2 + (lineAt - 1.2) * crossed : DARK);
      gl.uniform4f(color, rgba[0], rgba[1], rgba[2], rgba[3] * eased);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, strip.length / 3);

      if (!calm && onScreen) request();
    };

    const request = () => {
      frame ||= requestAnimationFrame(draw);
    };

    const paint = () => {
      const [r, g, b, a = 1] = getComputedStyle(canvas).color.match(/[\d.]+/g)!.map(Number);
      rgba = [r / 255, g / 255, b / 255, a];
      request();
    };

    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.clientWidth, canvas.clientHeight);
      gl.uniform1f(thickness, 1);
      const track = document.querySelector('.track');
      if (track) {
        lineAt = (track.getBoundingClientRect().left + 1) / canvas.clientWidth;
        gl.uniform1f(line, lineAt);
        run = track
          .getAnimations({ subtree: true })
          .find((a) => a instanceof CSSAnimation && a.animationName === 'glint');
      }
      request();
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const y = event.pageY;
      const inside = y < canvas.clientHeight + REACH;
      if (!inside && pointer.toPush === 0) return;
      pointer.toX = event.pageX;
      pointer.toY = y;
      // Start under the cursor instead of sweeping in from the corner.
      if (inside && pointer.push < 0.01) {
        pointer.x = pointer.toX;
        pointer.y = pointer.toY;
      }
      pointer.toPush = inside ? 1 : 0;
      request();
    };

    const leave = () => {
      pointer.toPush = 0;
      request();
    };

    paint();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const sight = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) request();
    });
    sight.observe(canvas);
    theme.addEventListener('change', paint);
    if (!calm) {
      addEventListener('pointermove', move, { passive: true });
      document.documentElement.addEventListener('pointerleave', leave);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sight.disconnect();
      theme.removeEventListener('change', paint);
      removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  return <canvas className="ribbon" ref={ref} aria-hidden="true" />;
}
