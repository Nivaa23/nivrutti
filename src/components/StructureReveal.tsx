"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  /** Colour behind the hidden layer. */
  fill: string;
  /** Draw a faint grid on the hidden layer. */
  grid?: boolean;
  /** Where the spot rests before anyone moves, as fractions of the box. */
  rest?: { x: number; y: number };
  /** The same, for screens up to 860px wide. */
  restNarrow?: { x: number; y: number };
  /** Spot radius as a fraction of the box's shorter side. */
  size?: number;
  style?: CSSProperties;
}

const TRAIL = 22;

/**
 * Uncovers a second layer wherever the pointer goes.
 *
 * Mark an element inside with `data-under="/image.webp"` to draw that image in
 * its place on the hidden layer, or `data-outline` to draw its text as outlines.
 * Until someone moves the pointer, the spot drifts on its own, so touch
 * visitors see it too. With reduced motion it stays still.
 */
export default function StructureReveal({
  children,
  className,
  fill,
  grid = false,
  rest = { x: 0.5, y: 0.5 },
  restNarrow = rest,
  size = 0.2,
  style,
}: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { x: restX, y: restY } = rest;
  const { x: narrowX, y: narrowY } = restNarrow;

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!box || !canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const layer = document.createElement("canvas");
    const images = new Map<string, HTMLImageElement>();
    let width = 0;
    let height = 0;
    let scale = 1;
    let frame = 0;
    let visible = false;
    let lastMove = -Infinity;
    const target = { x: 0, y: 0 };
    const trail: { x: number; y: number }[] = [];

    // The hidden layer only changes when the box does, so paint it once.
    const paintLayer = () => {
      const c = layer.getContext("2d");
      if (!c) return;
      layer.width = canvas.width;
      layer.height = canvas.height;
      c.scale(scale, scale);
      c.fillStyle = fill;
      c.fillRect(0, 0, width, height);
      if (grid) {
        c.strokeStyle = "rgba(255,255,255,0.16)";
        c.lineWidth = 1;
        c.beginPath();
        for (let x = 0.5; x < width; x += 48) {
          c.moveTo(x, 0);
          c.lineTo(x, height);
        }
        for (let y = 0.5; y < height; y += 48) {
          c.moveTo(0, y);
          c.lineTo(width, y);
        }
        c.stroke();
      }
      const origin = box.getBoundingClientRect();
      const zoom = origin.width / width || 1;
      const place = (el: Element) => {
        const r = el.getBoundingClientRect();
        return {
          x: (r.left - origin.left) / zoom,
          y: (r.top - origin.top) / zoom,
          w: r.width / zoom,
          h: r.height / zoom,
        };
      };
      box.querySelectorAll<HTMLElement>("[data-outline]").forEach((el) => {
        const css = getComputedStyle(el);
        const at = place(el);
        c.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
        c.fontStretch = "condensed";
        c.letterSpacing = css.letterSpacing === "normal" ? "0px" : css.letterSpacing;
        c.textBaseline = "alphabetic";
        const text = el.textContent ?? "";
        const m = c.measureText(text);
        const baseline =
          at.y + (at.h + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
        c.strokeStyle = "#fff";
        c.lineWidth = 2;
        c.strokeText(text, at.x, baseline);
      });
      box.querySelectorAll<HTMLElement>("[data-under]").forEach((el) => {
        const img = images.get(el.dataset.under ?? "");
        if (!img?.complete || !img.naturalWidth) return;
        const at = place(el);
        c.drawImage(img, at.x, at.y, at.w, at.h);
      });
    };

    const draw = (time: number) => {
      const radius = Math.min(width, height) * size;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.beginPath();
      trail.forEach((p, i) => {
        const r = radius * (1 - i / TRAIL) ** 0.8;
        for (let a = 0; a <= 40; a++) {
          const t = (a / 40) * Math.PI * 2;
          const wave =
            1 + 0.07 * Math.sin(t * 3 + time / 620 + i * 0.2) + 0.05 * Math.sin(t * 5 - time / 880);
          const x = p.x + Math.cos(t) * r * wave;
          const y = p.y + Math.sin(t) * r * wave;
          if (a) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
      });
      ctx.clip();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(layer, 0, 0);
      ctx.restore();
    };

    const narrow = window.matchMedia("(max-width: 860px)");
    const restAt = (time: number) => ({
      x: width * (narrow.matches ? narrowX : restX) + (still.matches ? 0 : Math.sin(time / 1500) * width * 0.1),
      y: height * (narrow.matches ? narrowY : restY) + (still.matches ? 0 : Math.sin(time / 1050) * height * 0.08),
    });

    const tick = (time: number) => {
      if (time - lastMove > 2600) Object.assign(target, restAt(time));
      const ease = time - lastMove > 2600 ? 0.06 : 0.24;
      trail[0].x += (target.x - trail[0].x) * ease;
      trail[0].y += (target.y - trail[0].y) * ease;
      for (let i = 1; i < trail.length; i++) {
        trail[i].x += (trail[i - 1].x - trail[i].x) * 0.42;
        trail[i].y += (trail[i - 1].y - trail[i].y) * 0.42;
      }
      draw(time);
      frame = requestAnimationFrame(tick);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      if (!visible || !width) return;
      if (still.matches) draw(0);
      else frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      width = box.offsetWidth;
      height = box.offsetHeight;
      if (!width || !height) return;
      scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const start = restAt(0);
      trail.length = 0;
      for (let i = 0; i < TRAIL; i++) trail.push({ ...start });
      paintLayer();
      run();
    };

    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const zoom = r.width / width || 1;
      target.x = (e.clientX - r.left) / zoom;
      target.y = (e.clientY - r.top) / zoom;
      lastMove = performance.now();
      if (still.matches && trail.length) {
        trail.forEach((p) => Object.assign(p, target));
        draw(0);
      }
    };

    box.querySelectorAll<HTMLElement>("[data-under]").forEach((el) => {
      const src = el.dataset.under;
      if (!src || images.has(src)) return;
      const img = new Image();
      images.set(src, img);
      img.onload = () => {
        paintLayer();
        run();
      };
      img.src = src;
    });

    const sizes = new ResizeObserver(resize);
    sizes.observe(box);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    seen.observe(box);
    document.fonts.ready.then(() => width && paintLayer());
    box.addEventListener("pointermove", move);
    still.addEventListener("change", run);

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
      box.removeEventListener("pointermove", move);
      still.removeEventListener("change", run);
    };
  }, [fill, grid, restX, restY, narrowX, narrowY, size]);

  return (
    <div ref={boxRef} className={className} style={{ position: "relative", ...style }}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
      />
    </div>
  );
}
