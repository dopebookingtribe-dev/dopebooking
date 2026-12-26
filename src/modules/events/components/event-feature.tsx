import Link from "next/link";
import { DemoBadge } from "@/components/ui/demo-badge";
import { Meta } from "@/components/ui/meta";
import { Picture } from "@/components/ui/picture";
import { formatEventRange } from "@/lib/datetime";
import { CONTAINERS, mobileSource } from "@/modules/media/image-specs";
import type { EventCard } from "../queries";
import { eventPlace } from "./event-row";

/** Day and month stamp, read in the event's own time zone. */
function dateStamp(iso: string, timeZone: string) {
  const date = new Date(iso);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone, ...options }).format(date);
  return { day: part({ day: "numeric" }), month: part({ month: "short" }) };
}

/** The round ticket stamp on an event's picture. The full date is in the text. */
export function DateStamp({
  startsAt,
  timezone,
  className = "",
}: {
  startsAt: string;
  timezone: string;
  className?: string;
}) {
  const stamp = dateStamp(startsAt, timezone);
  return (
    <p
      aria-hidden
      className={`flex size-16 shrink-0 flex-col items-center justify-center rounded-full bg-accent leading-none text-accent-ink ${className}`}
    >
      <span className="block font-display text-[1.625rem]">{stamp.day}</span>
      <span className="mt-0.5 block text-label font-semibold">
        {stamp.month}
      </span>
    </p>
  );
}

/**
 * An event with its picture. "lead" puts the words beside a wide picture;
 * the default card puts them below it.
 */
export function EventFeature({
  event,
  priority = false,
  showDemo = true,
  lead = false,
}: {
  event: EventCard;
  priority?: boolean;
  showDemo?: boolean;
  lead?: boolean;
}) {
  const place = eventPlace(event);
  return (
    <Link
      href={`/events/${event.slug}`}
      className={`group ${lead ? "page-grid items-end gap-y-4" : "block"}`}
    >
      <div
        className={`relative ${lead ? `col-span-full lg:col-span-8 ${CONTAINERS.eventShowcase}` : CONTAINERS.eventCompact} overflow-hidden rounded-media bg-surface-2`}
      >
        {event.cover ? (
          <Picture
            image={event.cover}
            // Phones get the portrait cover in the tall 4:5 lead frame.
            mobile={lead ? mobileSource(event.mobileCover, "belowSm") : null}
            decorative
            priority={priority}
            sizes={
              lead
                ? "(min-width: 1024px) 60vw, 92vw"
                : "(min-width: 640px) 46vw, 92vw"
            }
            className="zoom-on-hover"
          />
        ) : null}
        <DateStamp
          startsAt={event.startsAt}
          timezone={event.timezone}
          className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4"
        />
        {event.isDemo && showDemo ? (
          <DemoBadge className="absolute top-2.5 left-2.5" />
        ) : null}
      </div>
      <div className={lead ? "col-span-full lg:col-span-4" : "mt-4"}>
        <h3
          className={`font-display text-balance transition-colors duration-(--duration-micro) group-hover:text-accent ${lead ? "text-section" : "text-sub"}`}
        >
          {event.title}
        </h3>
        <Meta className="mt-2 text-text!">
          {formatEventRange(event.startsAt, event.endsAt, event.timezone)}
        </Meta>
        {place ? <Meta className="mt-0.5">{place}</Meta> : null}
        {lead && event.summary ? (
          <p className="mt-4 max-w-[48ch] text-muted">{event.summary}</p>
        ) : null}
      </div>
    </Link>
  );
}

/**
 * Events laid out for how many there are: one leads alone, two and three
 * share the row, more follow a lead.
 */
export function EventShowcase({
  events,
  priority = false,
  showDemo = true,
}: {
  events: EventCard[];
  priority?: boolean;
  showDemo?: boolean;
}) {
  const withLead = events.length === 1 || events.length > 3;
  const rest = withLead ? events.slice(1) : events;
  return (
    <div className="flex flex-col gap-10">
      {withLead ? (
        <EventFeature
          event={events[0]}
          lead
          priority={priority}
          showDemo={showDemo}
        />
      ) : null}
      {rest.length ? (
        <ul
          className={`grid gap-x-gap gap-y-9 sm:grid-cols-2 ${rest.length === 2 ? "" : "lg:grid-cols-3"}`}
        >
          {rest.map((event) => (
            <li key={event.id}>
              <EventFeature
                event={event}
                priority={priority && !withLead}
                showDemo={showDemo}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
