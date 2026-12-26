import Link from "next/link";
import { Icon } from "./icons";

/** The way back to the list, above the title of every detail page. */
export function BackLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`-my-2 inline-flex min-h-control items-center gap-2 text-meta font-medium text-muted transition-colors duration-(--duration-micro) hover:text-text ${className}`}
    >
      <Icon name="arrow-left" className="size-(--icon-sm)" />
      {children}
    </Link>
  );
}
