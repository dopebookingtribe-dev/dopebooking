import type { ComponentProps } from "react";
import { Icon } from "./icons";

/** A link that leaves the site, and says so. */
export function ExternalLink({
  className = "",
  children,
  rel = "noopener noreferrer",
  ...props
}: ComponentProps<"a">) {
  return (
    <a
      target="_blank"
      rel={rel}
      className={`inline-flex min-h-control items-center gap-1.5 underline decoration-line-strong underline-offset-4 transition-colors duration-(--duration-micro) hover:text-accent hover:decoration-accent ${className}`}
      {...props}
    >
      {children}
      <Icon name="external" className="size-(--icon-sm) text-muted" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
