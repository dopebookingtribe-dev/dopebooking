import type { ComponentProps } from "react";

/** Facts next to a title: dates, cities, places, references. */
export function Meta({ className = "", ...props }: ComponentProps<"p">) {
  return (
    <p className={`font-label text-meta text-muted ${className}`} {...props} />
  );
}
