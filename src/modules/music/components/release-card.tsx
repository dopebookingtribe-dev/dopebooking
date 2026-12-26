import Link from "next/link";
import { Badge } from "@/components/ui/demo-badge";
import { Meta } from "@/components/ui/meta";
import { Picture } from "@/components/ui/picture";
import { CONTAINERS } from "@/modules/media/image-specs";
import { formatCents } from "@/modules/marketplace/schemas";
import { releaseHref, type ReleaseCard as Card } from "../queries";
import { RELEASE_TYPES } from "../schemas";
import { PlayButton } from "./player";

/** Square cover with its record peeking out on hover, and a preview button. */
export function ReleaseCard({
  release,
  priority = false,
  showArtist = true,
}: {
  release: Card;
  priority?: boolean;
  showArtist?: boolean;
}) {
  const href = releaseHref(release);
  return (
    <article className="sleeve group relative">
      <div className="relative aspect-square">
        <div
          aria-hidden
          className="sleeve-disc absolute inset-[3%] rounded-full"
        />
        <Link
          href={href}
          className={`relative block ${CONTAINERS.releaseCover} overflow-hidden rounded-media bg-surface-2`}
        >
          {release.cover ? (
            <Picture
              image={release.cover}
              decorative
              priority={priority}
              sizes="(min-width: 1024px) 20vw, (min-width: 640px) 30vw, 46vw"
              className="zoom-on-hover"
            />
          ) : null}
          <span className="sr-only">
            {release.title}
            {showArtist ? ` by ${release.artist.name}` : ""}
          </span>
          {release.type !== "track" ? (
            <Badge className="absolute top-2.5 left-2.5">
              {RELEASE_TYPES[release.type]}
            </Badge>
          ) : null}
        </Link>
        {release.firstPreview ? (
          <PlayButton
            track={release.firstPreview}
            label={`${release.title} by ${release.artist.name}`}
            className="absolute right-3 bottom-3"
          />
        ) : null}
      </div>
      <div className="mt-3 min-w-0">
        <h3 className="truncate text-card font-semibold">
          <Link href={href} className="hover:text-accent" tabIndex={-1}>
            {release.title}
          </Link>
        </h3>
        <Meta className="mt-0.5 truncate">
          {[
            showArtist ? release.artist.name : null,
            release.subgenre?.name ?? release.genre?.name,
          ]
            .filter(Boolean)
            .join(", ")}
        </Meta>
        {release.price !== null ? (
          <p className="mt-1 font-label text-body">
            {formatCents(release.price, release.currency)}
          </p>
        ) : null}
      </div>
    </article>
  );
}
