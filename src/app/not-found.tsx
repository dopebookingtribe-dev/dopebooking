import { PageHero } from "@/components/site/page-hero";
import { StringArt } from "@/components/site/string-art";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <PageHero
      title="This page took a different stage."
      body="The page you're looking for doesn't exist or has moved. The lineup, the events and the shop are where they always were."
      actions={
        <>
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/artists" variant="secondary">
            Artists
          </ButtonLink>
          <ButtonLink href="/events" variant="secondary">
            Events
          </ButtonLink>
        </>
      }
      emblem={<StringArt variant={2} className="size-full" />}
    />
  );
}
