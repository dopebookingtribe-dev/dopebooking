"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { photoCredit } from "@/lib/photo-credit";
import { Icon } from "./icons";

export type ViewerItem = {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  /** Artwork title (shown in the wall label). */
  title?: string | null;
  credits?: { name: string; href: string }[];
  /** Year, medium, dimensions… */
  lines?: string[];
  description?: string | null;
  href?: string | null;
  /** Photographer. */
  credit?: string | null;
};

const control =
  "inline-flex size-control items-center justify-center rounded-full bg-bg/80 text-text transition-colors duration-(--duration-micro) hover:bg-text hover:text-bg disabled:opacity-35";

/**
 * The one full-screen viewer, for photos and artworks. Pictures are always
 * shown whole, and small ones at most one and a half times their own size. Arrow keys, swipe and buttons step through; a click zooms in
 * where you point and a second click zooms out; Escape closes and returns
 * to the picture that opened it. An artwork's wall label stays beside it on
 * large screens and folds under it on phones.
 */
export function Lightbox({
  items,
  index,
  onIndex,
  label = "Picture viewer",
}: {
  items: ViewerItem[];
  index: number | null;
  onIndex: (index: number | null) => void;
  label?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const current = index === null ? null : items[index];

  const step = useCallback(
    (delta: number) => {
      if (index === null || items.length < 2) return;
      setZoom(null);
      onIndex((index + delta + items.length) % items.length);
    },
    [index, items.length, onIndex],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (index !== null && !dialog.open) dialog.showModal();
    if (index === null && dialog.open) dialog.close();
  }, [index]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    const onClose = () => {
      setZoom(null);
      onIndex(null);
    };
    dialog.addEventListener("keydown", onKey);
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("keydown", onKey);
      dialog.removeEventListener("close", onClose);
    };
  }, [step, onIndex]);

  const point = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * 100,
      y: ((event.clientY - box.top) / box.height) * 100,
    };
  };

  const hasLabel = !!(
    current?.title ||
    current?.lines?.length ||
    current?.credits?.length
  );

  const many = items.length > 1;

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      className="m-0 h-dvh max-h-none w-screen max-w-none overscroll-contain bg-bg p-0 text-text open:flex"
    >
      {current ? (
        <div className="fade-in flex size-full flex-col lg:flex-row">
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="flex items-center justify-between gap-4 px-gutter py-2">
              <p className="text-meta text-muted" aria-live="polite">
                {many ? `${(index ?? 0) + 1} of ${items.length}` : null}
                {current.credit ? (
                  <span className={many ? "ml-4" : ""}>
                    {photoCredit(current.credit)}
                  </span>
                ) : null}
              </p>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="-mr-3 inline-flex min-h-control items-center gap-2 rounded-control px-3 text-meta font-semibold hover:bg-text/10"
              >
                Close
                <Icon name="close" />
              </button>
            </div>
            <div
              className={`relative min-h-0 flex-1 touch-pan-y overflow-hidden ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
              onPointerDown={(event) => {
                swipe.current = { x: event.clientX, y: event.clientY };
              }}
              onPointerUp={(event) => {
                const start = swipe.current;
                swipe.current = null;
                if (!start) return;
                const dx = event.clientX - start.x;
                const dy = event.clientY - start.y;
                if (!zoom && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
                  step(dx < 0 ? 1 : -1);
                  return;
                }
                if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
                  setZoom(zoom ? null : point(event));
                }
              }}
              onPointerMove={(event) => {
                if (zoom && event.pointerType === "mouse")
                  setZoom(point(event));
              }}
            >
              <Image
                key={current.id}
                src={current.url}
                alt={current.alt}
                fill
                sizes={hasLabel ? "(min-width: 1024px) 75vw, 100vw" : "100vw"}
                draggable={false}
                style={{
                  margin: "auto",
                  maxWidth: current.width * 1.5,
                  maxHeight: current.height * 1.5,
                  ...(zoom
                    ? {
                        transform: "scale(2.2)",
                        transformOrigin: `${zoom.x}% ${zoom.y}%`,
                      }
                    : null),
                }}
                className="art-fade object-contain transition-transform duration-(--duration-image) ease-out select-none"
              />
            </div>
            <div className="flex items-center justify-between gap-4 px-gutter py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              <p className="hidden text-label text-muted sm:block">
                Click the picture to zoom.
                {many ? " Arrow keys or swipe to browse." : ""}
              </p>
              {hasLabel ? (
                <button
                  type="button"
                  onClick={() => setInfoOpen((open) => !open)}
                  aria-expanded={infoOpen}
                  className="inline-flex min-h-control items-center gap-1.5 text-meta font-semibold lg:hidden"
                >
                  About this work
                  <Icon
                    name="chevron-down"
                    className={`size-(--icon-sm) transition-transform duration-(--duration-ui) ${infoOpen ? "" : "rotate-180"}`}
                  />
                </button>
              ) : null}
              {many ? (
                <div className="ml-auto flex gap-2">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    className={control}
                    aria-label="Previous picture"
                  >
                    <Icon name="arrow-left" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className={control}
                    aria-label="Next picture"
                  >
                    <Icon name="arrow-right" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {hasLabel ? (
            <aside
              className={`${infoOpen ? "block" : "hidden"} max-h-[40dvh] overflow-y-auto border-t border-line bg-surface-1 px-gutter py-6 lg:block lg:max-h-none lg:w-[22rem] lg:border-t-0 lg:border-l lg:px-8 lg:py-16`}
            >
              {current.title ? (
                <h2 className="font-serif-art text-[2rem] leading-tight italic">
                  {current.title}
                </h2>
              ) : null}
              {current.credits?.length ? (
                <p className="mt-3 text-lead">
                  {current.credits.map((person, i) => (
                    <span key={person.href}>
                      {i
                        ? i === current.credits!.length - 1
                          ? " & "
                          : ", "
                        : ""}
                      <Link
                        href={person.href}
                        className="underline decoration-line-strong underline-offset-4 hover:text-accent"
                      >
                        {person.name}
                      </Link>
                    </span>
                  ))}
                </p>
              ) : null}
              {current.lines?.length ? (
                <ul className="mt-4 flex flex-col gap-1 text-meta text-muted">
                  {current.lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              ) : null}
              {current.description ? (
                <p className="mt-6 line-clamp-[10] text-meta text-text/85">
                  {current.description}
                </p>
              ) : null}
              {current.href ? (
                <Link
                  href={current.href}
                  className="mt-6 inline-flex min-h-control items-center text-meta font-semibold underline decoration-line-strong underline-offset-[6px] hover:text-accent"
                >
                  Open the artwork page
                </Link>
              ) : null}
            </aside>
          ) : null}
        </div>
      ) : null}
    </dialog>
  );
}
