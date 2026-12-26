import { Container } from "@/components/ui/container";
import { EmptyState, SectionHeader } from "@/components/ui/section";
import { getSiteSettings } from "@/modules/cms/queries";
import { getPublishedEvents } from "../queries";
import { EventShowcase } from "./event-feature";
import { EventRow } from "./event-row";

export async function EventList() {
  const [{ upcoming, past }, settings] = await Promise.all([
    getPublishedEvents(),
    getSiteSettings(),
  ]);
  const showDemo = settings.showDemoLabels;
  return (
    <Container className="pt-block pb-section">
      <section aria-labelledby="upcoming-heading">
        {upcoming.length ? (
          <>
            <SectionHeader
              heading="Upcoming"
              id="upcoming-heading"
              className="mb-5 sm:mb-6"
            />
            <EventShowcase events={upcoming} priority showDemo={showDemo} />
          </>
        ) : (
          <>
            <h2 id="upcoming-heading" className="sr-only">
              Upcoming
            </h2>
            <EmptyState
              as="p"
              title="No dates announced right now"
              body="New festivals and nights appear here as soon as they're confirmed. Planning one yourself? We can bring the artists."
              primary={{ label: "Book an artist", href: "/artists" }}
              secondary={{ label: "Festival services", href: "/services" }}
            />
          </>
        )}
      </section>
      {past.length ? (
        <section aria-labelledby="past-heading" className="mt-section">
          <SectionHeader
            heading="Past"
            id="past-heading"
            className="mb-5 sm:mb-6"
          />
          <ul className="border-t border-line">
            {past.map((event) => (
              <li key={event.id}>
                <EventRow event={event} showDemo={showDemo} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </Container>
  );
}
