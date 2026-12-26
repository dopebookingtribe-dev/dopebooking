"use client";

import { useEffect, useRef } from "react";
import { MANDALA, wedgeAngle } from "./mandala-geometry";

/**
 * Home's playable kaleidoscope. It lies on top of the finished Mandala and
 * draws the same figure, so nothing changes until someone plays with it:
 * moving the mouse over the hero turns the pattern, a click gives it a spin.
 * It loads its picture on the first of those moves, comes to rest by itself,
 * and never starts for visitors who prefer reduced motion or have no mouse.
 */
export function Kaleidoscope({
  src,
  segments = 12,
  turn = 18,
  className = "",
}: {
  /** The same optimised picture the Mandala shows. */
  src: string;
  segments?: number;
  turn?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.closest("section");
    const context = canvas?.getContext("2d");
    if (!canvas || !host || !context) return;
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    const step = 360 / segments;
    const rad = Math.PI / 180;
    let image: HTMLImageElement | null = null;
    let ready = false;
    let frame = 0;
    let visible = true;
    let angle = turn;
    let goal = turn;
    let spin = 0;

    const draw = () => {
      if (!image || !ready) return;
      const size = canvas.width;
      const unit = size / 200;
      const scale =
        MANDALA.cover / Math.min(image.naturalWidth, image.naturalHeight);
      const w = image.naturalWidth * scale;
      const h = image.naturalHeight * scale;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, size, size);
      for (let i = 0; i < segments; i++) {
        const { rotate, mirror } = wedgeAngle(i, step);
        context.setTransform(unit, 0, 0, unit, size / 2, size / 2);
        context.rotate(rotate * rad);
        if (mirror) context.scale(1, -1);
        context.save();
        context.beginPath();
        context.moveTo(0, 0);
        context.arc(0, 0, MANDALA.disc, 0, (step + 0.6) * rad);
        context.closePath();
        context.clip();
        context.rotate(angle * rad);
        context.drawImage(image, -w / 2, -h / 2, w, h);
        context.restore();
      }
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const size = Math.round(canvas.clientWidth * ratio);
      if (size && size !== canvas.width) {
        canvas.width = canvas.height = size;
        draw();
      }
    };

    const tick = () => {
      frame = 0;
      if (!visible) return;
      goal += spin;
      spin *= 0.95;
      angle += (goal - angle) * 0.07;
      draw();
      // Stop once it has come to rest: no work while nobody is playing.
      if (Math.abs(goal - angle) > 0.02 || Math.abs(spin) > 0.01) {
        frame = requestAnimationFrame(tick);
      }
    };
    const kick = () => {
      if (ready && !frame) frame = requestAnimationFrame(tick);
    };

    const load = () => {
      if (image) return;
      image = new Image();
      image.decoding = "async";
      image.onload = () => {
        ready = true;
        resize();
        draw();
        canvas.style.opacity = "1";
        kick();
      };
      image.src = src;
    };

    let lastX: number | null = null;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      load();
      if (lastX !== null) goal += (event.clientX - lastX) * 0.09;
      lastX = event.clientX;
      kick();
    };
    const onLeave = () => {
      lastX = null;
    };
    const onClick = (event: MouseEvent) => {
      if ((event.target as HTMLElement).closest("a, button")) return;
      spin = Math.min(6, spin + 4);
      kick();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    });
    observer.observe(canvas);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("click", onClick);
    };
  }, [src, segments, turn]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`opacity-0 transition-opacity duration-(--duration-ui) ${className}`}
    />
  );
}
