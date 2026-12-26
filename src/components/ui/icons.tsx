import type { SVGProps } from "react";

/*
 * The site's icon set: 24 px grid, 1.75 px round strokes to sit next to the
 * rounded display type. Always decorative; the control around it has the name.
 */
const PATHS = {
  "chevron-down": "M6 9.5l6 6 6-6",
  "chevron-left": "M14.5 6l-6 6 6 6",
  "chevron-right": "M9.5 6l6 6-6 6",
  "arrow-left": "M19 12H5m6-6l-6 6 6 6",
  "arrow-right": "M5 12h14m-6-6l6 6-6 6",
  external: "M9 6h9v9M18 6L6.5 17.5",
  close: "M6 6l12 12M18 6L6 18",
  menu: "M4 8h16M4 16h16",
  search: "M16.2 16.2L21 21M18 11a7 7 0 11-14 0 7 7 0 0114 0z",
  filter: "M4 7h16M7 12h10M10 17h4",
  bag: "M5.5 8.5h13l1 12h-15l1-12zM9 11V7a3 3 0 016 0v4",
  plus: "M12 5v14M5 12h14",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  className = "size-(--icon-md)",
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      {...props}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export function PlayIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`shrink-0 fill-current ${className}`}
    >
      <path d="M8 5.2v13.6a.8.8 0 001.2.7l10.6-6.8a.8.8 0 000-1.4L9.2 4.5A.8.8 0 008 5.2z" />
    </svg>
  );
}
