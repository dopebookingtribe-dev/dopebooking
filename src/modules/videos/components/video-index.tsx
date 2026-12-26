import Link from "next/link";
import { MediaTabs } from "@/components/site/media-tabs";
import { Container } from "@/components/ui/container";
import { getPublishedVideos } from "../queries";
import { VideoCard } from "./video-card";

export async function VideoIndex() {
  const videos = await getPublishedVideos();
  return (
    <Container className="py-12 sm:py-16">
      <MediaTabs active="videos" />
      {videos.length ? (
        <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2">
          {videos.map((video, index) => (
            <li key={video.id}>
              <VideoCard video={video} priority={index < 2} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 max-w-prose text-lg text-muted">
          Aftermovies, live sets and short films appear here once they&apos;re
          published. Until then, have a look at the{" "}
          <Link
            href="/gallery"
            className="text-text underline underline-offset-4"
          >
            photo galleries
          </Link>
          .
        </p>
      )}
    </Container>
  );
}
