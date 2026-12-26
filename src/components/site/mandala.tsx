import { getImageProps } from "next/image";
import { useId } from "react";
import { MANDALA, wedgeAngle, wedgePath } from "./mandala-geometry";

/*
 * The kaleidoscope as a finished figure: one picture in mirrored wedges that
 * close into a mandala. Drawn on the server as SVG, so it is complete before
 * any script runs. On Home a canvas (kaleidoscope.tsx) draws the same figure
 * on top once someone plays with it.
 */

/** The optimised address of the picture, for the canvas to reuse. */
export function mandalaSource(
  image: { url: string; width: number; height: number },
  resolution: number,
) {
  return getImageProps({
    src: image.url,
    alt: "",
    width: resolution,
    height: Math.round((resolution * image.height) / image.width),
  }).props.src;
}

export function Mandala({
  image,
  segments = 12,
  turn = 18,
  resolution = 828,
  ring = true,
  open = false,
  className = "",
}: {
  image: { url: string; width: number; height: number };
  /** Even number of wedges. */
  segments?: number;
  /** Which part of the picture shows, in degrees. */
  turn?: number;
  /** Width the picture is loaded at (one of Next's image widths). */
  resolution?: 640 | 828 | 1080 | 1200 | 1920;
  ring?: boolean;
  /** Turn into place once on load (Home only). */
  open?: boolean;
  className?: string;
}) {
  const id = useId();
  const href = mandalaSource(image, resolution);
  const scale = MANDALA.cover / Math.min(image.width, image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  const step = 360 / segments;

  return (
    <svg
      aria-hidden
      viewBox="-100 -100 200 200"
      className={`mandala ${open ? "mandala-open" : ""} ${className}`}
      style={{ "--turn": `${turn}deg` } as React.CSSProperties}
    >
      <defs>
        <clipPath id={id}>
          <path d={wedgePath(step)} />
        </clipPath>
      </defs>
      {ring ? (
        <circle
          r={MANDALA.ring}
          fill="none"
          stroke="var(--line-strong)"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      <g className="mandala-art">
        {Array.from({ length: segments }, (_, index) => {
          const { rotate, mirror } = wedgeAngle(index, step);
          return (
            <g
              key={index}
              transform={`rotate(${rotate})${mirror ? " scale(1 -1)" : ""}`}
            >
              <g clipPath={`url(#${id})`} className="mandala-wedge">
                <image
                  href={href}
                  x={(-width / 2).toFixed(2)}
                  y={(-height / 2).toFixed(2)}
                  width={width.toFixed(2)}
                  height={height.toFixed(2)}
                  preserveAspectRatio="none"
                />
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
