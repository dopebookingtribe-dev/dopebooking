"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageTitle } from "@/components/ui/page-title";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    // Picked up by the hosting logs (and an error tracker once added).
    console.error(error);
  }, [error]);

  return (
    <Container className="pb-section">
      <PageTitle
        title="Something went off-beat."
        note={
          <p>
            This page couldn&apos;t load. Try again, and if it keeps happening,
            come back in a few minutes.
          </p>
        }
      />
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={() => retry()}>Try again</Button>
        <ButtonLink href="/" variant="secondary">
          Back to home
        </ButtonLink>
      </div>
    </Container>
  );
}
