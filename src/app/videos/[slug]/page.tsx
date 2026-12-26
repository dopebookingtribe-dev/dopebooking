import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Container } from "@/components/ui/container";
import { Meta } from "@/components/ui/meta";
import { PageSection, SectionHeader } from "@/components/ui/section";
import { DetailSkeleton } from "@/components/ui/skeletons";
import { VideoCard } from "@/modules/videos/components/video-card";
import { VideoPlayer } from "@/modules/videos/components/video-player";
import {
  getPublishedVideo,
  getPublishedVideos,
} from "@/modules/videos/queries";

type Props = PageProps<"/videos/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const video = await getPublishedVideo(slug);
  if (!video) return { title: "Video not found" };
  return {
    title: video.title,
    description: video.description?.slice(0, 155) ?? video.title,
    alternates: { canonical: `/videos/${video.slug}` },
    openGraph: {
      title: `${video.title} | DopeBooking`,
      type: "video.other",
      images: video.poster ? [{ url: video.poster.url }] : undefined,
    },
  };
}

export default function VideoPage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Video params={params} />
    </Suspense>
  );
}

async function Video({ params }: { params: Props["params"] }) {
  const { slug } = await params;
  const video = await getPublishedVideo(slug);
  if (!video) notFound();
  const more = (await getPublishedVideos())
    .filter((other) => other.id !== video.id)
    .slice(0, 4);

  const link =
    "text-text underline decoration-line-strong underline-offset-4 hover:decoration-accent";
  return (
    <>
      <Container className="pt-4 pb-section sm:pt-6">
        <BackLink href="/videos">All videos</BackLink>
        <div className="mt-4 max-w-[min(100%,130svh)]">
          <VideoPlayer
            source={{
              provider: video.provider,
              ref: video.ref,
              fileUrl: video.fileUrl,
              mimeType: video.mimeType,
            }}
            title={video.title}
            poster={video.poster}
            priority
          />
        </div>
        <h1 className="mt-7 max-w-[56rem] font-display text-section text-balance">
          {video.title}
        </h1>
        {video.event || video.artist ? (
          <Meta className="mt-2 flex flex-wrap gap-x-4">
            {video.artist ? (
              <Link href={`/artists/${video.artist.slug}`} className={link}>
                {video.artist.stageName}
              </Link>
            ) : null}
            {video.event ? (
              <Link href={`/events/${video.event.slug}`} className={link}>
                {video.event.title}
              </Link>
            ) : null}
          </Meta>
        ) : null}
        {video.description ? (
          <p className="mt-4 max-w-[66ch] text-lead text-text/90">
            {video.description}
          </p>
        ) : null}
      </Container>

      {more.length ? (
        <PageSection label="More videos" band>
          <SectionHeader
            heading="More videos"
            link={{ label: "All videos", href: "/videos" }}
          />
          <ul className="grid gap-x-gap gap-y-10 sm:grid-cols-2">
            {more.map((other) => (
              <li key={other.id}>
                <VideoCard video={other} />
              </li>
            ))}
          </ul>
        </PageSection>
      ) : null}
    </>
  );
}
