import Link from "next/link";
import { PlayIcon } from "@/components/ui/icons";
import { Picture } from "@/components/ui/picture";
import { CONTAINERS } from "@/modules/media/image-specs";
import type { VideoCard as VideoCardData } from "../queries";

export function VideoCard({
  video,
  priority = false,
}: {
  video: VideoCardData;
  priority?: boolean;
}) {
  return (
    <Link href={`/videos/${video.slug}`} className="group block">
      <div
        className={`relative ${CONTAINERS.video} overflow-hidden rounded-media bg-surface-2`}
      >
        {video.poster ? (
          <Picture
            image={{ ...video.poster, alt: "" }}
            decorative
            priority={priority}
            sizes="(min-width: 640px) 46vw, 92vw"
            className="zoom-on-hover"
          />
        ) : null}
        <span
          aria-hidden
          className="absolute bottom-3 left-3 flex size-11 items-center justify-center rounded-full bg-accent text-accent-ink"
        >
          <PlayIcon className="ml-0.5 size-5" />
        </span>
      </div>
      <h3 className="mt-4 font-display text-sub text-balance transition-colors duration-(--duration-micro) group-hover:text-accent">
        {video.title}
      </h3>
    </Link>
  );
}
