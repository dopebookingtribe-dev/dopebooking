import Link from "next/link";
import type { CSSProperties } from "react";
import { DemoBadge } from "@/components/ui/demo-badge";
import { Meta } from "@/components/ui/meta";
import { Picture } from "@/components/ui/picture";
import { StringArt } from "@/components/site/string-art";
import { CONTAINERS, mobileSource } from "@/modules/media/image-specs";
import type { ArtArtistCard, ArtExhibitionCard } from "../queries";
import { formatDateRange } from "../schemas";
import { placeLabel, TimingBadge } from "./art-ui";

function names(ids: string[], artists: Map<string, ArtArtistCard>, max = 3) {
  const list = ids
    .map((id) => artists.get(id)?.name)
    .filter(Boolean) as string[];
  if (!list.length) return null;
  const shown = list.slice(0, max).join(", ");
  return list.length > max ? `${shown} and ${list.length - max} more` : shown;
}

function Cover({
  exhibition,
  sizes,
  priority,
}: {
  exhibition: ArtExhibitionCard;
  sizes: string;
  priority: boolean;
}) {
  if (!exhibition.cover) {
    return (
      <div
        aria-hidden
        className="flex size-full items-center justify-center bg-surface-1"
      >
        <StringArt variant={2} className="w-3/4 opacity-50" />
      </div>
    );
  }
  return (
    <Picture
      image={exhibition.cover}
      mobile={mobileSource(exhibition.mobileCover, "belowSm")}
      decorative
      priority={priority}
      sizes={sizes}
      className="zoom-on-hover"
    />
  );
}

/**
 * An exhibition with its poster. "feature" puts the words beside a large
 * picture; the default card puts them below a 4:5 print. The exhibition's
 * own colour runs along the top of the picture.
 */
export function ExhibitionCardView({
  exhibition,
  artists,
  variant = "default",
  priority = false,
  showDemo = true,
  headingLevel = 3,
}: {
  exhibition: ArtExhibitionCard;
  artists: Map<string, ArtArtistCard>;
  variant?: "feature" | "default";
  priority?: boolean;
  showDemo?: boolean;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const dates = formatDateRange(
    exhibition.startsOn,
    exhibition.endsOn,
    exhibition.dateNote,
  );
  const place = placeLabel(exhibition);
  const who = names(exhibition.artistIds, artists);
  const feature = variant === "feature";

  return (
    <Link
      href={`/art-gallery/exhibitions/${exhibition.slug}`}
      className={`group ${feature ? "page-grid items-end gap-y-4" : "block"}`}
      style={
        {
          "--thread": exhibition.accent ?? "var(--accent)",
        } as CSSProperties
      }
    >
      <div
        className={`relative ${feature ? `col-span-full lg:col-span-8 ${CONTAINERS.artExhibitionFeature}` : CONTAINERS.artExhibitionCard} overflow-hidden rounded-media border-t-4 border-(--thread) bg-surface-2`}
      >
        <Cover
          exhibition={exhibition}
          sizes={
            feature
              ? "(min-width: 1024px) 60vw, 92vw"
              : "(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw"
          }
          priority={priority}
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <TimingBadge timing={exhibition.timing} />
          {exhibition.isDemo && showDemo ? <DemoBadge /> : null}
        </div>
      </div>
      <div className={feature ? "col-span-full lg:col-span-4" : "mt-4"}>
        <Heading
          className={`font-display text-balance transition-colors duration-(--duration-micro) group-hover:text-accent ${feature ? "text-section" : "text-sub"}`}
        >
          {exhibition.title}
        </Heading>
        {feature && exhibition.subtitle ? (
          <p className="mt-2 font-serif-art text-[1.375rem] text-text/85 italic">
            {exhibition.subtitle}
          </p>
        ) : null}
        <Meta className="mt-2 text-text!">{dates}</Meta>
        {exhibition.festival ? <Meta>{exhibition.festival.name}</Meta> : null}
        {place ? <Meta>{place}</Meta> : null}
        {who ? <Meta className="mt-2 line-clamp-2">With {who}</Meta> : null}
      </div>
    </Link>
  );
}

/** Exhibitions in a grid that fits their number. */
export function ExhibitionGrid({
  exhibitions,
  artists,
  showDemo = true,
}: {
  exhibitions: ArtExhibitionCard[];
  artists: Map<string, ArtArtistCard>;
  showDemo?: boolean;
}) {
  return (
    <ul
      className={`grid gap-x-gap gap-y-10 sm:grid-cols-2 ${exhibitions.length === 2 || exhibitions.length === 4 ? "" : "lg:grid-cols-3"}`}
    >
      {exhibitions.map((exhibition) => (
        <li key={exhibition.id}>
          <ExhibitionCardView
            exhibition={exhibition}
            artists={artists}
            showDemo={showDemo}
          />
        </li>
      ))}
    </ul>
  );
}
