import Link from "next/link";
import { DemoBadge } from "@/components/ui/demo-badge";
import { Meta } from "@/components/ui/meta";
import { Picture } from "@/components/ui/picture";
import { countryName } from "@/lib/countries";
import { formatEventRange } from "@/lib/datetime";
import { CONTAINERS } from "@/modules/media/image-specs";
import type { EventCard } from "../queries";

export function eventPlace(
  event: Pick<EventCard, "venueName" | "city" | "country">,
) {
  return [event.venueName, event.city, countryName(event.country)]
    .filter(Boolean)
    .join(", ");
}

/** List row: date, title and place, with a cover thumbnail. */
export function EventRow({
  event,
  showDemo = true,
}: {
  event: EventCard;
  showDemo?: boolean;
}) {
  const place = eventPlace(event);
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group page-grid items-center gap-y-1 border-b border-line py-4"
    >
      <Meta className="col-span-3 row-start-1 self-end md:col-span-2 md:self-center lg:col-span-3">
        {formatEventRange(event.startsAt, event.endsAt, event.timezone)}
      </Meta>
      <div className="col-span-3 md:col-span-4 lg:col-span-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="font-display text-sub transition-colors duration-(--duration-micro) group-hover:text-accent">
            {event.title}
          </h3>
          {event.isDemo && showDemo ? <DemoBadge /> : null}
        </div>
        {place ? <Meta className="mt-1">{place}</Meta> : null}
      </div>
      <div
        className={`relative col-span-1 col-start-4 row-span-2 row-start-1 ${CONTAINERS.eventRow} overflow-hidden rounded-media bg-surface-2 md:col-span-2 md:col-start-7 md:row-span-1 lg:col-start-11`}
      >
        {event.cover ? (
          <Picture
            image={event.cover}
            decorative
            sizes="(min-width: 768px) 14rem, 24vw"
            className="zoom-on-hover"
          />
        ) : null}
      </div>
    </Link>
  );
}
