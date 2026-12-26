import type { ComponentProps } from "react";

/** The one page width. Everything on the site lines up with its edges. */
export function Container({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      className={`mx-auto w-full max-w-(--container) px-gutter ${className}`}
      {...props}
    />
  );
}
