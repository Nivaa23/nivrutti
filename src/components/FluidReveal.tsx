"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { onMotionChange, readMotion } from "@/lib/motion";

interface Props {
  /** Must contain the portrait, marked `data-portrait`. The scene is drawn over it. */
  children: ReactNode;
  className?: string;
  portrait: string;
  helmet: string;
  /** The helmet as lines (red) and how far down the helmet each point is (green). */
  mesh: string;
  /** Start with the helmet on, and let the pointer take it off. */
  reverse?: boolean;
}

// Where the helmet sits in the portrait image, as fractions of its size.
const HELMET = { x: 0.487, y: 0.29, w: 0.176, h: 0.17 };

// How far the head turns and tilts, in radians.
const MAX_TURN = 0.3;
const MAX_TILT = 0.17;

const VERTEX = `#version 300 es
in vec2 at;
out vec2 uv;
void main() { uv = at * .5 + .5; gl_Position = vec4(at, 0., 1.); }`;

const NOISE = `
vec2 hash(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1. + 2. * fract(sin(p) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(
    mix(dot(hash(i), f), dot(hash(i + vec2(1, 0)), f - vec2(1, 0)), u.x),
    mix(dot(hash(i + vec2(0, 1)), f - vec2(0, 1)), dot(hash(i + 1.), f - 1.), u.x), u.y);
}`;

// The wet area: it follows the pointer, drifts like liquid and slowly dries.
const WET = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D before;
uniform vec2 size, from, to, head, headSize;
uniform float radius, time, dry, flood;
${NOISE}
void main() {
  vec2 p = uv * size;
  vec2 q = p / radius;
  vec2 drift = vec2(noise(q * .8 + time * .25), noise(q * .8 - time * .25 + 9.)) * radius * .022;
  float wet = texture(before, (p - drift) / size).r - dry;
  vec2 way = to - from;
  float along = clamp(dot(p - from, way) / max(dot(way, way), 1e-4), 0., 1.);
  float d = distance(p, from + way * along) / radius;
  d += noise(q * 1.3 + time * .4) * .45;
  wet = max(wet, smoothstep(1.05, .35, d));
  wet = max(wet, flood * smoothstep(1.5, .9, length((p - head) / headSize)));
  color = vec4(clamp(wet, 0., 1.), 0., 0., 1.);
}`;

const SCENE = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D wetness, portrait, helmet, mesh;
uniform vec2 size, pointer, shift, turn, gaze;
uniform vec4 box;
uniform float time, reverse;
${NOISE}
vec4 layer(sampler2D image, vec2 p) {
  vec2 at = (p - box.xy) / box.zw;
  vec2 inside = step(vec2(0.), at) * step(at, vec2(1.));
  // The bias keeps the full-size image in use when it is drawn slightly smaller.
  return texture(image, at, -.7) * inside.x * inside.y;
}
// The head turns in 3D. The photo is laid over a simple head shape, and each
// pixel looks up where its point sat before the turn. Sizes are in pixels of
// the full portrait, 3258 x 3720. Facing forward, nothing moves.
const vec2 FULL = vec2(3258., 3720.);
float bump(vec2 p, vec2 at, vec2 wide) { p = (p - at) / wide; return exp(-.5 * dot(p, p)); }
float faceDepth(vec2 p) {
  float v = (p.y - 1120.) / 590.;
  float wide = mix(440., 330., smoothstep(.15, .9, v));
  float u = clamp((p.x - 1568.) / wide, -1., 1.);
  float high = clamp((1060. - p.y) / 540., 0., 1.);
  float z = 400. * (1. - u * u) * (1. - high * high);
  z += 95. * bump(p, vec2(1562., 1215.), vec2(62., 62.)) + 45. * bump(p, vec2(1562., 1110.), vec2(45., 90.));
  return z - 22. * (bump(p, vec2(1419., 1090.), vec2(75., 45.)) + bump(p, vec2(1709., 1088.), vec2(75., 45.)));
}
float helmetDepth(vec2 p) {
  float u = clamp((p.x - 1587.) / 575., -1., 1.);
  float high = clamp((1120. - p.y) / 680., 0., 1.);
  return 520. * (1. - u * u) * (1. - high * high);
}
vec2 turned(float z, vec2 p) {
  vec2 c = p - vec2(1570., 1330.);
  // The neck is the hinge: it sits below and behind the face.
  return vec2(sin(turn.x) * (z + 70.) - sin(turn.x) * .05 * c.y, sin(turn.y) * (z * .8 + 30.));
}
vec2 faceSource(vec2 p) {
  vec2 q = p;
  if (abs(p.x - 1580.) > 680. || abs(p.y - 1180.) > 760.) return p;
  for (int i = 0; i < 6; i++) {
    // The shirt stays still, and the neck eases between it and the jaw.
    float hold = 1. - smoothstep(1560., 1830., q.y);
    q = p - turned(faceDepth(q), q) * hold;
  }
  // The eyes get there before the head does.
  for (int side = 0; side < 2; side++) {
    vec2 e = (q - (side == 0 ? vec2(1419., 1091.) : vec2(1709., 1089.))) / vec2(56., 27.);
    q -= gaze * vec2(15., 5.) * (1. - smoothstep(.25, 1., length(e)));
  }
  return q;
}
vec2 helmetSource(vec2 p) {
  vec2 q = p;
  if (abs(p.x - 1587.) > 900. || abs(p.y - 1080.) > 950.) return p - turned(0., p);
  for (int i = 0; i < 6; i++) q = p - turned(helmetDepth(q), q);
  return q;
}
// Wind tunnel: streaks of air that part around the helmet, seen or not.
float wind(vec2 p, float lanes, float weight, float seed) {
  vec2 u = (p - box.xy - box.zw * vec2(.487, .29)) / (box.zw * vec2(.2, .2));
  float r = max(dot(u, u), 1.);
  // Straight in the open, bent only close to the helmet.
  float turn = pow(r, -1.7);
  float across = u.y * (1. - turn) * lanes;
  float lane = floor(across);
  vec2 luck = hash(vec2(lane, seed)) * .5 + .5;
  float run = u.x * (1. + turn) / mix(.75, 1.9, luck.x) - time * mix(.3, .75, luck.y) + luck.x * 31.;
  float here = fract(run);
  float there = hash(vec2(lane + seed, floor(run))).x * .5 + .5;
  // A rounded nose and a long tail, thinning out behind it.
  float body = smoothstep(.1, .86, here) * smoothstep(.9, .885, here) * step(.5, there);
  float off = abs(fract(across) - .5) / max(fwidth(across), 1e-4);
  float wide = weight * mix(.2, 2.2, there) * body * size.y / 950.;
  return (1. - smoothstep(wide - .5, wide + .7, off)) * body * smoothstep(1., 1.25, r) * mix(.35, 1., luck.y);
}
void main() {
  // Pixels from the top left, like the page.
  vec2 p = vec2(uv.x, 1. - uv.y) * size;
  vec2 q = p / size.y;
  vec2 away = q - pointer / size.y;
  vec2 bent = q + away * exp(-dot(away, away) * 9.) * .22;

  vec2 s = p - shift;
  vec3 ground = vec3(.949, .957, .969);
  float air = wind(bent * size.y, 11., .8, 0.) * .55 + wind(bent * size.y, 4.2, 2.3, 40.) * .5;
  ground = mix(ground, vec3(.64, .70, .80), min(air, 1.));

  vec2 at = (s - box.xy) / box.zw * FULL;
  vec2 face = box.xy + faceSource(at) / FULL * box.zw;
  vec2 shell = box.xy + helmetSource(at) / FULL * box.zw;
  vec4 me = layer(portrait, face), on = layer(helmet, shell), wire = layer(mesh, shell);

  float wet = texture(wetness, uv).r;
  float ripple = noise(q * 5.5 + vec2(time * .12, -time * .09)) + .5 * noise(q * 11. + time * .1);
  float edge = wet + ripple * .62 * smoothstep(.02, .5, wet) * (1.15 - wet);
  float w = max(fwidth(edge), .004);
  float shown = smoothstep(.40 - w, .40 + w, edge);
  shown = mix(shown, 1. - shown, reverse);

  // A slice travels down the mesh, crown to chin, and the lines fade behind it.
  float behind = mix(-.04, 1.75, fract(time / 2.1)) - wire.g;
  float trail = smoothstep(0., .012, behind) * exp(-max(behind, 0.) * 4.2);
  float front = smoothstep(0., .008, behind) * exp(-max(behind, 0.) * 38.);
  float drawn = wire.r * (1. - shown);
  vec3 c = ground * (1. - me.a) + me.rgb;
  c = mix(c, vec3(.16, .20, .32), drawn * trail * mix(.85, .42, me.a));
  c = mix(c, vec3(.867, .039, .173), drawn * front * .9);
  // The helmet's shadow fades with the liquid instead of being cut by its edge.
  float hue = max(on.r, max(on.g, on.b)) / max(on.a, .001);
  float shade = (1. - smoothstep(.55, .9, on.a)) * (1. - smoothstep(.1, .16, hue));
  float near = smoothstep(.0, .95, wet);
  near = mix(near * near, (1. - near) * (1. - near), reverse);
  on *= mix(shown, near, shade);
  c = c * (1. - on.a) + on.rgb;
  color = vec4(c, 1.);
}`;

function program(gl: WebGL2RenderingContext, fragment: string) {
  const made = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
  }
  gl.bindAttribLocation(made, 0, "at");
  gl.linkProgram(made);
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) return null;
  const found = new Map<string, WebGLUniformLocation | null>();
  return {
    use: () => gl.useProgram(made),
    at: (name: string) => {
      if (!found.has(name)) found.set(name, gl.getUniformLocation(made, name));
      return found.get(name) ?? null;
    },
  };
}

/**
 * The portrait in a stream of air, with a scan of the helmet around it. The
 * helmet itself appears as liquid wherever the pointer goes, and the head turns to
 * look at it. It plays by itself until someone moves, so touch visitors see it
 * too. With motion switched off, or without WebGL, it stays still.
 */
export default function FluidReveal({ children, className, portrait, helmet, mesh, reverse = false }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", { alpha: false, antialias: false });
    if (!box || !canvas || !gl) return;
    const wetting = program(gl, WET);
    const scene = program(gl, SCENE);
    if (!wetting || !scene) return;

    let still = !readMotion();
    let gone = false;
    let ready = false;
    let visible = false;
    let frame = 0;
    let width = 0;
    let height = 0;
    let started = 0;
    let last = 0;
    let lastMove = -Infinity;
    const rect = { x: 0, y: 0, w: 0, h: 0 };
    const target = { x: 0, y: 0 };
    const spot = { x: 0, y: 0 };
    const shift = { x: 0, y: 0 };
    const look = { x: 0, y: 0 };
    const turn = { x: 0, y: 0 };
    const gaze = { x: 0, y: 0 };

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const texture = () => {
      const made = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, made);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      return made;
    };
    const pair = [0, 1].map(() => ({ image: texture(), buffer: gl.createFramebuffer() }));
    const wetSize = { w: 1, h: 1 };

    const middle = () => ({ x: rect.x + rect.w * HELMET.x, y: rect.y + rect.h * HELMET.y });

    const resize = () => {
      width = box.offsetWidth;
      height = box.offsetHeight;
      const image = box.querySelector<HTMLElement>("[data-portrait]");
      if (!width || !height || !image) return;
      Object.assign(rect, {
        x: image.offsetLeft,
        y: image.offsetTop,
        w: image.offsetWidth,
        h: image.offsetHeight,
      });
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      wetSize.h = 260;
      wetSize.w = Math.round((260 * width) / height);
      for (const { image: wet, buffer } of pair) {
        gl.bindTexture(gl.TEXTURE_2D, wet);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, wetSize.w, wetSize.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, wet, 0);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      rest();
      run();
    };

    // Facing forward, with the helmet partly on.
    const rest = () => {
      const m = middle();
      Object.assign(target, { x: m.x + rect.w * 0.08, y: m.y });
      Object.assign(spot, target);
      for (const point of [shift, look, turn, gaze]) Object.assign(point, { x: 0, y: 0 });
    };

    const draw = (now: number) => {
      if (!started) started = now;
      // When still, hold the moment between two scans.
      const time = still ? 2.69 : (now - started) / 1000;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const m = middle();
      const reach = { x: rect.w * HELMET.w, y: rect.h * HELMET.h };

      const idle = now - lastMove > 2400;
      if (idle && !still) {
        target.x = m.x + Math.sin(time * 1.15 + 0.6) * reach.x * 0.85;
        target.y = m.y + Math.sin(time * 0.83) * reach.y * 0.75;
      }
      const from = { ...spot };
      const ease = 1 - Math.exp(-dt * (idle ? 3 : 13));
      spot.x += (target.x - spot.x) * ease;
      spot.y += (target.y - spot.y) * ease;
      const lean = 1 - Math.exp(-dt * 4);
      const pull = idle || still ? 0 : 0.014;
      shift.x += ((target.x - width / 2) * pull - shift.x) * lean;
      shift.y += ((target.y - height / 2) * pull - shift.y) * lean;

      // The eyes lead, and the head follows. Left alone, it looks around slowly.
      const aim = idle ? { x: Math.sin(time * 0.55) * 0.45, y: Math.sin(time * 0.37) * 0.25 } : look;
      const quick = 1 - Math.exp(-dt * 16);
      const slow = 1 - Math.exp(-dt * 5.5);
      turn.x += (aim.x - turn.x) * slow;
      turn.y += (aim.y - turn.y) * slow;
      gaze.x += (aim.x - gaze.x) * quick;
      gaze.y += (aim.y - gaze.y) * quick;

      const [next, before] = pair;
      pair.reverse();
      wetting.use();
      gl.bindFramebuffer(gl.FRAMEBUFFER, next.buffer);
      gl.viewport(0, 0, wetSize.w, wetSize.h);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, before.image);
      gl.uniform1i(wetting.at("before"), 0);
      gl.uniform2f(wetting.at("size"), width, height);
      gl.uniform2f(wetting.at("from"), from.x, height - from.y);
      gl.uniform2f(wetting.at("to"), spot.x, height - spot.y);
      gl.uniform2f(wetting.at("head"), m.x, height - m.y);
      gl.uniform2f(wetting.at("headSize"), reach.x, reach.y);
      gl.uniform1f(wetting.at("radius"), rect.h * (reverse ? 0.17 : 0.135));
      gl.uniform1f(wetting.at("time"), time);
      gl.uniform1f(wetting.at("dry"), still ? 0 : dt * 0.62);
      // The page opens with the helmet fully on, then it runs off.
      gl.uniform1f(wetting.at("flood"), !reverse && !still && time < 0.9 ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      scene.use();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindTexture(gl.TEXTURE_2D, next.image);
      gl.uniform1i(scene.at("wetness"), 0);
      images.forEach((image, i) => {
        gl.activeTexture(gl.TEXTURE1 + i);
        gl.bindTexture(gl.TEXTURE_2D, image.texture);
        gl.uniform1i(scene.at(image.name), i + 1);
      });
      gl.uniform2f(scene.at("size"), width, height);
      gl.uniform2f(scene.at("pointer"), spot.x, spot.y);
      gl.uniform2f(scene.at("shift"), shift.x, shift.y);
      gl.uniform2f(scene.at("turn"), turn.x * MAX_TURN, turn.y * MAX_TILT);
      gl.uniform2f(scene.at("gaze"), gaze.x, gaze.y);
      gl.uniform4f(scene.at("box"), rect.x, rect.y, rect.w, rect.h);
      gl.uniform1f(scene.at("time"), time + 12);
      gl.uniform1f(scene.at("reverse"), reverse ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(tick);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      if (!ready || !visible || !width) return;
      last = performance.now();
      if (still) draw(last);
      else frame = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      if (!visible || still) return;
      const r = box.getBoundingClientRect();
      const zoom = r.width / width || 1;
      target.x = (e.clientX - r.left) / zoom;
      target.y = (e.clientY - r.top) / zoom;
      const m = middle();
      look.x = Math.tanh(((target.x - m.x) / (width / 2)) * 1.3);
      look.y = Math.tanh(((target.y - m.y) / (height / 2)) * 1.1);
      lastMove = performance.now();
    };

    const images = (
      [
        ["portrait", portrait],
        ["helmet", helmet],
        ["mesh", mesh],
      ] as const
    ).map(([name, src]) => ({ name, src, texture: texture() }));
    Promise.all(
      images.map(async (image) => {
        const file = new Image();
        file.src = image.src;
        await file.decode();
        if (gone) return;
        gl.bindTexture(gl.TEXTURE_2D, image.texture);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, file);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      }),
    ).then(
      () => {
        if (gone) return;
        ready = true;
        canvas.style.opacity = "1";
        run();
      },
      () => {}, // The plain portrait underneath stays visible.
    );

    const sizes = new ResizeObserver(resize);
    sizes.observe(box);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    seen.observe(box);
    const lost = (e: Event) => {
      e.preventDefault();
      gone = true;
      cancelAnimationFrame(frame);
      canvas.style.opacity = "0";
    };
    canvas.addEventListener("webglcontextlost", lost);
    window.addEventListener("pointermove", move);
    const offMotion = onMotionChange(() => {
      still = !readMotion();
      if (still) resize();
      else run();
    });

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      window.removeEventListener("pointermove", move);
      offMotion();
    };
  }, [portrait, helmet, mesh, reverse]);

  return (
    <div ref={boxRef} className={className}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0,
          transition: "opacity 0.3s",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
