import { Badge } from "@/components/ui/demo-badge";
import { countryName } from "@/lib/countries";
import { TIMING_LABELS, type Timing } from "../schemas";

/*
 * The Peppino Gallery's own small vocabulary, on top of the site's shared
 * sections, headers and controls:
 * - the arch (a gallery niche) frames people,
 * - the wall label (title in a serif italic, then maker, year, medium)
 *   accompanies every artwork, as in a museum,
 * - an exhibition's accent colour draws thin threads, never text.
 */

export type CmsLinkLike = { label: string; href: string };

/** "Now on view", "Upcoming" or "Archive". */
export function TimingBadge({
  timing,
  className = "",
}: {
  timing: Timing;
  className?: string;
}) {
  const tone = { current: "success", upcoming: "accent", past: "neutral" };
  return (
    <Badge tone={tone[timing] as "success"} className={className}>
      {timing === "current" ? (
        <span
          aria-hidden
          className="art-pulse size-1.5 rounded-full bg-current"
        />
      ) : null}
      {TIMING_LABELS[timing]}
    </Badge>
  );
}

export function placeLabel(item: {
  venueName?: string | null;
  city: string | null;
  country: string | null;
}) {
  return [item.venueName, item.city, countryName(item.country)]
    .filter(Boolean)
    .join(", ");
}

/** Plain text with blank lines between paragraphs. Never HTML. */
export function ArtParagraphs({
  text,
  className = "",
}: {
  text: string | null;
  className?: string;
}) {
  if (!text) return null;
  return (
    <>
      {text
        .split(/\n\s*\n/)
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part, index) => (
          <p key={index} className={`whitespace-pre-line ${className}`}>
            {part}
          </p>
        ))}
    </>
  );
}

/** Escaped JSON-LD (a "<" in content can't close the script tag). */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export const siteUrl = (path: string) =>
  new URL(
    path,
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ).toString();
