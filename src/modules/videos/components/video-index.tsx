import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/section";
import { GalleryGrid } from "@/modules/galleries/components/gallery-card";
import { getPublishedGalleries } from "@/modules/galleries/queries";
import { getSiteSettings } from "@/modules/cms/queries";
import { getPublishedVideos } from "../queries";
import { VideoCard } from "./video-card";

export async function VideoIndex() {
  const videos = await getPublishedVideos();
  if (!videos.length) return <NoVideos />;
  const columns =
    videos.length === 1
      ? "lg:max-w-[60rem]"
      : videos.length === 2 || videos.length === 4
        ? "sm:grid-cols-2"
        : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <Container className="pt-block pb-section">
      <h2 className="sr-only">All videos</h2>
      <ul className={`grid gap-x-gap gap-y-10 ${columns}`}>
        {videos.map((video, index) => (
          <li key={video.id}>
            <VideoCard video={video} priority={index < 2} />
          </li>
        ))}
      </ul>
    </Container>
  );
}

/** Nothing to watch yet: say so, and show the photos from the same weekends. */
async function NoVideos() {
  const [galleries, settings] = await Promise.all([
    getPublishedGalleries(),
    getSiteSettings(),
  ]);
  return (
    <Container className="pt-block pb-section">
      <EmptyState
        title="No videos published yet"
        body="Aftermovies, live sets and short films go up here once they're cut."
        primary={
          galleries.length
            ? undefined
            : { label: "Upcoming events", href: "/events" }
        }
      />
      {galleries.length ? (
        <section aria-labelledby="photos-instead" className="mt-block">
          <h3 id="photos-instead" className="mb-5 text-lead font-semibold">
            Until then, photos from the dancefloor
          </h3>
          <GalleryGrid
            galleries={galleries.slice(0, 2)}
            showDemo={settings.showDemoLabels}
          />
        </section>
      ) : null}
    </Container>
  );
}
