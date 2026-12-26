import type { BookingRequestRow } from "@/lib/supabase/database.types";
import { countryName } from "@/lib/countries";
import { Meta } from "@/components/ui/meta";
import { formatDay, formatMoney } from "@/modules/workflow/constants";

export { formatDay, formatMoney } from "@/modules/workflow/constants";

/** Read-only facts of a request. `showPrivate` adds contact details (staff). */
export function BookingSummary({
  booking,
  showPrivate = false,
}: {
  booking: BookingRequestRow;
  showPrivate?: boolean;
}) {
  const rows: [string, string | null][] = [
    ["Event", booking.event_name],
    ["Organiser", booking.organisation],
    ["Date", formatDay(booking.event_date)],
    [
      "Place",
      [booking.venue_name, booking.city, countryName(booking.country)]
        .filter(Boolean)
        .join(", "),
    ],
    ["Guests", booking.expected_attendance?.toLocaleString("en-GB") ?? null],
    [
      "Set length",
      booking.set_length_minutes
        ? `${booking.set_length_minutes / 60} h`
        : null,
    ],
    ["Budget", formatMoney(booking.budget_amount, booking.budget_currency)],
    ...(showPrivate
      ? ([
          ["Email", booking.contact_email],
          ["Phone", booking.contact_phone],
        ] as [string, string | null][])
      : []),
  ];

  return (
    <div className="flex flex-col gap-6">
      {booking.quote_amount !== null ? (
        <div className="rounded-panel border border-accent/50 p-5">
          <Meta>Our quote</Meta>
          <p className="mt-2 font-display text-section text-accent">
            {formatMoney(booking.quote_amount, booking.quote_currency)}
          </p>
          {booking.quote_note ? (
            <p className="mt-3 text-meta whitespace-pre-line text-muted">
              {booking.quote_note}
            </p>
          ) : null}
        </div>
      ) : null}
      <dl className="divide-y divide-line border-y border-line">
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-[7rem_1fr] gap-4 py-3 text-meta"
            >
              <dt className="text-muted">{label}</dt>
              <dd className="break-words">{value}</dd>
            </div>
          ))}
      </dl>
      {booking.message ? (
        <div>
          <Meta>Message</Meta>
          <p className="mt-2 text-meta whitespace-pre-line">
            {booking.message}
          </p>
        </div>
      ) : null}
    </div>
  );
}
