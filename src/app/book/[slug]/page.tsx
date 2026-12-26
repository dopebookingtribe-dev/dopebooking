import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "@/components/ui/back-link";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Picture } from "@/components/ui/picture";
import { FormSkeleton } from "@/components/ui/skeletons";
import { getCurrentUser } from "@/lib/auth/dal";
import { COUNTRIES } from "@/lib/countries";
import { ArtistLens } from "@/modules/artists/components/artist-card";
import { CONTAINERS } from "@/modules/media/image-specs";
import { getPublishedArtist } from "@/modules/artists/queries";
import { createBookingRequest } from "@/modules/bookings/actions";
import { BookingRequestForm } from "@/modules/bookings/components/booking-request-form";

type Props = PageProps<"/book/[slug]">;

export const metadata: Metadata = {
  title: "Request a booking",
  robots: { index: false },
};

export default function BookArtistPage({ params }: Props) {
  return (
    <Container className="pt-4 pb-section sm:pt-6">
      <Suspense fallback={<FormSkeleton />}>
        <Booking params={params} />
      </Suspense>
    </Container>
  );
}

async function Booking({ params }: { params: Props["params"] }) {
  const { slug } = await params;
  const artist = await getPublishedArtist(slug);
  if (!artist) notFound();
  const user = await getCurrentUser();

  return (
    <>
      <BackLink href={`/artists/${artist.slug}`}>
        {artist.stageName}&apos;s profile
      </BackLink>
      <div className="mt-4 page-grid gap-y-7 lg:mt-6 lg:grid-rows-[auto_1fr]">
        <div className="col-span-full flex items-center gap-5 lg:col-span-8">
          <div
            className={`relative w-20 shrink-0 lg:hidden ${CONTAINERS.artistLens} overflow-hidden rounded-full bg-surface-2`}
          >
            {artist.portrait ? (
              <Picture image={artist.portrait} decorative sizes="5rem" />
            ) : null}
          </div>
          <h1 className="font-display text-title text-balance">
            Book {artist.stageName}
          </h1>
        </div>
        <div className="col-span-full lg:col-span-8">
          {user ? (
            <BookingRequestForm
              artistName={artist.stageName}
              countries={COUNTRIES}
              action={createBookingRequest.bind(null, artist.id, artist.slug)}
            />
          ) : (
            <>
              <p className="max-w-[56ch] text-lead text-muted">
                Create a free account or sign in to send a booking request.
                You&apos;ll be able to follow its status and talk to our booking
                team in one place.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink
                  href={`/signup?next=${encodeURIComponent(`/book/${artist.slug}`)}`}
                  size="lg"
                >
                  Create account
                </ButtonLink>
                <ButtonLink
                  href={`/login?next=${encodeURIComponent(`/book/${artist.slug}`)}`}
                  variant="secondary"
                  size="lg"
                >
                  Sign in
                </ButtonLink>
              </div>
            </>
          )}
        </div>
        <aside className="col-span-full lg:col-span-3 lg:col-start-10 lg:row-span-2 lg:row-start-1">
          <div className="hidden lg:block">
            <ArtistLens artist={artist} priority sizes="20rem" />
          </div>
          <h2 className="text-lead font-semibold lg:mt-7">
            What happens after you send it
          </h2>
          <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-muted marker:text-text">
            <li>We check the date with {artist.stageName}.</li>
            <li>You get availability and a quote.</li>
            <li>You decide. Nothing is binding before that.</li>
          </ol>
        </aside>
      </div>
    </>
  );
}
