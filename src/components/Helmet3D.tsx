"use client";

import { useEffect, useRef } from "react";
import shape from "@/data/helmet-shape.json";

/**
 * The supplied helmet photo wrapped round a helmet-shaped surface, so it can be turned.
 * Facing forward it is the photo. The photo only shows the front, so turning is limited.
 * helmet-shape.json holds the outline: for each ring its height, half width and centre.
 */
const SEGMENTS = 96;
const CAMERA = 4.2;
const DIP = 0.345; // how far each ring bows down towards the viewer
const DEPTH = 1.04;
const MAX_TURN = 0.85;
const MAX_TILT = 0.38;

const VERTEX = `attribute vec3 p,n;attribute vec2 u;uniform mat3 r;uniform vec2 s;varying vec2 v;varying float d;
void main(){vec3 q=r*p;float w=(4.2-q.z)/4.2;gl_Position=vec4(q.xy*s,-q.z*.3*w,w);v=u;
vec3 L=normalize(vec3(-.35,.75,.6));d=dot(r*n,L)-dot(n,L);}`;
const FRAGMENT = `precision mediump float;varying vec2 v;varying float d;uniform sampler2D t;uniform float card;
void main(){vec4 c=texture2D(t,v);if(card>.5){if(c.a<.02)discard;gl_FragColor=c;return;}
if(!gl_FrontFacing){gl_FragColor=vec4(.035,.04,.055,1.);return;}gl_FragColor=vec4(c.rgb*(1.+.3*d),1.);}`;

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

function buildSurface() {
  const { y: ringY, a: ringA, c: ringC, h } = shape;
  const rings = ringY.length;
  const mid = h / 2;
  const angle = (j: number) => (j / SEGMENTS) * 2 * Math.PI - Math.PI;
  const at = (i: number, j: number) => {
    const a = ringA[i];
    const depth = a * Math.cos(angle(j));
    return [ringC[i] + a * Math.sin(angle(j)) - 0.5, ringY[i] + DIP * depth, DEPTH * depth];
  };
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j <= SEGMENTS; j++) {
      const [x, y, z] = at(i, j);
      const k = (CAMERA - z) / CAMERA;
      position.push(x * k, (mid - y) * k, z);
      uv.push(x + 0.5, (ringY[i] + DIP * ringA[i] * Math.abs(Math.cos(angle(j)))) / h);
      const down = at(Math.min(i + 1, rings - 1), j);
      const up = at(Math.max(i - 1, 0), j);
      const right = at(i, (j + 1) % SEGMENTS);
      const left = at(i, (j - 1 + SEGMENTS) % SEGMENTS);
      const a = [down[0] - up[0], up[1] - down[1], down[2] - up[2]];
      const b = [right[0] - left[0], left[1] - right[1], right[2] - left[2]];
      const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const length = Math.hypot(n[0], n[1], n[2]) || 1;
      normal.push(n[0] / length, n[1] / length, n[2] / length);
    }
  }
  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < SEGMENTS; j++) {
      const a = i * (SEGMENTS + 1) + j;
      const b = a + SEGMENTS + 1;
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const surfaceCount = index.length;
  // The flat photo stands inside the surface. Only the fins and side knobs stick out of it.
  const first = position.length / 3;
  for (const [x, y] of [[0, 0], [1, 0], [0, 0.62], [1, 0.62]]) {
    position.push(x - 0.5, mid - y * h, 0);
    uv.push(x, y);
    normal.push(0, 0, 1);
  }
  index.push(first, first + 2, first + 1, first + 1, first + 2, first + 3);
  return { position, normal, uv, index, surfaceCount };
}

type Matrix = number[]; // 3 × 3, by column
const multiply = (a: Matrix, b: Matrix): Matrix =>
  [0, 1, 2].flatMap((c) => [0, 1, 2].map((r) => a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]));
const turnX = (t: number): Matrix => [1, 0, 0, 0, Math.cos(t), Math.sin(t), 0, -Math.sin(t), Math.cos(t)];
const turnY = (t: number): Matrix => [Math.cos(t), 0, -Math.sin(t), 0, 1, 0, Math.sin(t), 0, Math.cos(t)];
const LEAN = Math.atan(DIP / DEPTH);

function createRenderer(canvas: HTMLCanvasElement, photo: HTMLImageElement, cutout: HTMLImageElement) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) return null;
  const { position, normal, uv, index, surfaceCount } = buildSurface();

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const attribute = (name: string, data: number[], size: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  };
  attribute("p", position, 3);
  attribute("n", normal, 3);
  attribute("u", uv, 2);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);

  const sharper = gl.getExtension("EXT_texture_filter_anisotropic");
  const texture = (image: HTMLImageElement, premultiply: boolean) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  };
  const surface = texture(photo, false);
  const card = texture(cutout, true);
  const uTurn = gl.getUniformLocation(program, "r");
  const uScale = gl.getUniformLocation(program, "s");
  const uCard = gl.getUniformLocation(program, "card");
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  return (turn: number, tilt: number) => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(uTurn, false, multiply(turnX(tilt), multiply(turnX(LEAN), multiply(turnY(turn), turnX(-LEAN)))));
    const size = 1.56 * Math.min(w, h / 1.1);
    gl.uniform2f(uScale, size / w, size / h);
    gl.uniform1f(uCard, 0);
    gl.bindTexture(gl.TEXTURE_2D, surface);
    gl.drawElements(gl.TRIANGLES, surfaceCount, gl.UNSIGNED_SHORT, 0);
    gl.uniform1f(uCard, 1);
    gl.bindTexture(gl.TEXTURE_2D, card);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, surfaceCount * 2);
  };
}

const load = async (src: string) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

export default function Helmet3D({ active, className }: { active: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const draw = useRef<Promise<ReturnType<typeof createRenderer>> | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    draw.current ??= Promise.all([
      load("/assets/images/menu/helmet-surface.webp"),
      load("/assets/images/menu/helmet-cutout.webp"),
    ]).then(([photo, cutout]) => createRenderer(canvas, photo, cutout), () => null);
    if (!active) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let turn = calm ? 0 : -1;
    let tilt = 0;
    let turnSpeed = 0;
    let tiltSpeed = 0;
    let look = { turn: 0, tilt: 0, at: -Infinity };
    let drag: { x: number; y: number; fromTurn: number; fromTilt: number; turn: number; tilt: number } | null = null;
    let frame = 0;
    let last = 0;
    let ended = false;

    const onMove = (e: PointerEvent) => {
      if (drag) {
        drag.turn = clamp(drag.fromTurn + (e.clientX - drag.x) * 0.007, MAX_TURN);
        drag.tilt = clamp(drag.fromTilt + (e.clientY - drag.y) * 0.005, MAX_TILT);
      } else if (e.pointerType === "mouse") {
        const box = canvas.getBoundingClientRect();
        look = {
          turn: clamp(((e.clientX - box.left - box.width / 2) / window.innerWidth) * 1.5, 0.62),
          tilt: clamp(((e.clientY - box.top - box.height / 2) / window.innerHeight) * 0.5, 0.2),
          at: performance.now(),
        };
      }
    };
    const onDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, fromTurn: turn, fromTilt: tilt, turn, tilt };
    };
    const onUp = () => {
      drag = null;
    };
    window.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    draw.current.then((render) => {
      if (!render || ended) return;
      const step = (now: number) => {
        frame = requestAnimationFrame(step);
        const dt = last ? Math.min((now - last) / 1000, 0.04) : 0;
        last = now;
        // Dragged, else facing the cursor, else swaying on its own.
        const idle = now - look.at > 2600;
        const sway = { turn: Math.sin(now / 1500) * 0.5, tilt: Math.sin(now / 2300) * 0.07 };
        const goal = drag ?? (calm ? { turn: 0, tilt: 0 } : idle ? sway : look);
        const pull = drag ? 260 : 42;
        const damping = drag ? 30 : 9;
        turnSpeed += ((goal.turn - turn) * pull - turnSpeed * damping) * dt;
        tiltSpeed += ((goal.tilt - tilt) * pull - tiltSpeed * damping) * dt;
        turn += turnSpeed * dt;
        tilt += tiltSpeed * dt;
        render(turn, tilt);
      };
      frame = requestAnimationFrame(step);
    });

    return () => {
      ended = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, [active]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
