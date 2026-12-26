import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/section";
import { getSiteSettings } from "@/modules/cms/queries";
import { getPublishedGalleries } from "../queries";
import { GalleryGrid } from "./gallery-card";

export async function GalleryIndex() {
  const [galleries, settings] = await Promise.all([
    getPublishedGalleries(),
    getSiteSettings(),
  ]);
  return (
    <Container className="pt-block pb-section">
      {galleries.length ? (
        <>
          <h2 className="sr-only">Photo galleries</h2>
          <GalleryGrid
            galleries={galleries}
            priority
            showDemo={settings.showDemoLabels}
          />
        </>
      ) : (
        <EmptyState
          title="The first galleries are being edited"
          body="Photos from the festivals we work on appear here after each weekend."
          primary={{ label: "Upcoming events", href: "/events" }}
        />
      )}
    </Container>
  );
}
