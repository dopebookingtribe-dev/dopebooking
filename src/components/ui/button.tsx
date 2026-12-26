import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "ghost" | "text";
type Size = "sm" | "md" | "lg";

/*
 * The pill shape belongs to actions only. Filters, tabs, inputs and badges
 * have their own shapes, so a button always reads as "this does something".
 */
const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[color,background-color,border-color,opacity] duration-(--duration-micro) ease-out select-none disabled:pointer-events-none disabled:opacity-45 aria-busy:cursor-progress";

const sizes: Record<Size, string> = {
  sm: "min-h-control-sm px-4 text-meta",
  md: "min-h-control px-5 text-meta",
  lg: "min-h-control-lg px-6 text-base sm:px-7",
};

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-accent-ink hover:bg-accent-hover active:bg-accent active:opacity-85",
  secondary:
    "border border-line-strong text-text hover:border-text hover:bg-text/5 active:bg-text/10",
  ghost: "text-muted hover:bg-text/5 hover:text-text active:bg-text/10",
  text: "px-0! rounded-badge! underline decoration-line-strong decoration-1 underline-offset-[6px] hover:text-accent hover:decoration-accent",
};

export function buttonClasses(
  variant: Variant = "primary",
  className = "",
  size: Size = "md",
) {
  return `${base} ${sizes[size]} ${variants[variant]} ${className}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, className, size)}
      {...props}
    />
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return (
    <Link className={buttonClasses(variant, className, size)} {...props} />
  );
}

/** Round, icon-only control. `label` is its accessible name and tooltip. */
export function IconButton({
  label,
  className = "",
  children,
  ...props
}: ComponentProps<"button"> & { label: string }) {
  return (
    <button type="button" aria-label={label} title={label} {...props}>
      <span
        className={`inline-flex size-control items-center justify-center rounded-full text-text transition-colors duration-(--duration-micro) hover:bg-text/10 ${className}`}
      >
        {children}
      </span>
    </button>
  );
}
