import type { ReactNode } from "react";
import { ButtonLink } from "./button";
import { Container } from "./container";

type LinkLike = { label: string; href: string };

/** A page section on the shared rhythm. `band` puts it on the raised surface. */
export function PageSection({
  id,
  label,
  band = false,
  className = "",
  children,
}: {
  id?: string;
  label: string;
  band?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-label={label}
      className={`page-section ${band ? "is-band" : ""} ${className}`}
    >
      <Container>{children}</Container>
    </section>
  );
}

/** Section heading, optional intro and one link, always in the same place. */
export function SectionHeader({
  heading,
  body,
  link,
  as: Tag = "h2",
  id,
  className = "mb-block",
}: {
  heading: string;
  body?: string;
  link?: LinkLike;
  as?: "h2" | "h3";
  id?: string;
  className?: string;
}) {
  const hasLink = !!link && link.label !== "" && link.href !== "";
  if (!heading && !body && !hasLink) return null;
  return (
    <div
      className={`flex flex-wrap items-end justify-between gap-x-10 gap-y-3 ${className}`}
    >
      <div className="max-w-[46rem]">
        {heading ? (
          <Tag
            id={id}
            className={`font-display text-balance ${Tag === "h2" ? "text-section" : "text-sub"}`}
          >
            {heading}
          </Tag>
        ) : null}
        {body ? (
          <p className="mt-3 max-w-[58ch] text-lead text-balance text-muted sm:mt-4">
            {body}
          </p>
        ) : null}
      </div>
      {hasLink ? (
        <ButtonLink href={link.href} variant="text" className="-my-2">
          {link.label}
        </ButtonLink>
      ) : null}
    </div>
  );
}

/** What a list shows before it has content: what goes here and where to go. */
export function EmptyState({
  title,
  body,
  primary,
  secondary,
  as: Tag = "h2",
  children,
}: {
  title: string;
  body?: ReactNode;
  primary?: LinkLike;
  secondary?: LinkLike;
  as?: "h2" | "h3" | "p";
  children?: ReactNode;
}) {
  return (
    <div className="max-w-[44rem]">
      <Tag className="font-display text-section text-balance">{title}</Tag>
      {body ? (
        <p className="mt-4 max-w-[56ch] text-lead text-muted">{body}</p>
      ) : null}
      {primary || secondary ? (
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          {primary ? (
            <ButtonLink href={primary.href} variant="secondary">
              {primary.label}
            </ButtonLink>
          ) : null}
          {secondary ? (
            <ButtonLink href={secondary.href} variant="text">
              {secondary.label}
            </ButtonLink>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}
