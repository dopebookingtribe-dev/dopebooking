import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailHero } from "@/components/site/detail-hero";
import { Container } from "@/components/ui/container";
import { DemoBadge } from "@/components/ui/demo-badge";
import { Meta } from "@/components/ui/meta";
import {
  EmptyState,
  PageSection,
  SectionHeader,
} from "@/components/ui/section";
import { DetailSkeleton } from "@/components/ui/skeletons";
import { getSiteSettings } from "@/modules/cms/queries";
import { GalleryGrid } from "@/modules/galleries/components/gallery-card";
import { PhotoGrid } from "@/modules/galleries/components/photo-grid";
import {
  getPublishedGalleries,
  getPublishedGallery,
} from "@/modules/galleries/queries";

type Props = PageProps<"/gallery/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const gallery = await getPublishedGallery(slug);
  if (!gallery) return { title: "Gallery not found" };
  return {
    title: gallery.seoTitle ?? gallery.title,
    description:
      gallery.seoDescription ??
      gallery.description?.slice(0, 155) ??
      `Photos: ${gallery.title}`,
    alternates: { canonical: `/gallery/${gallery.slug}` },
    // Sample galleries show the layout; keep them out of search results.
    ...(gallery.isDemo ? { robots: { index: false } } : {}),
    openGraph: {
      title: `${gallery.title} | DopeBooking`,
      images: gallery.cover
        ? [{ url: gallery.cover.url, alt: gallery.cover.alt }]
        : undefined,
    },
  };
}

export default function GalleryPage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Gallery params={params} />
    </Suspense>
  );
}

async function Gallery({ params }: { params: Props["params"] }) {
  const { slug } = await params;
  const [gallery, settings, all] = await Promise.all([
    getPublishedGallery(slug),
    getSiteSettings(),
    getPublishedGalleries(),
  ]);
  if (!gallery) notFound();
  const count = gallery.images.length;
  const others = all.filter((other) => other.id !== gallery.id).slice(0, 3);

  return (
    <>
      <DetailHero
        back={{ href: "/gallery", label: "All photos" }}
        title={gallery.title}
        facts={
          <>
            <Meta className="text-text!">
              {count} {count === 1 ? "photo" : "photos"}
            </Meta>
            {gallery.photographer ? (
              <Meta>Photography: {gallery.photographer}</Meta>
            ) : null}
            {gallery.event ? (
              <Meta>
                From{" "}
                <Link
                  href={`/events/${gallery.event.slug}`}
                  className="text-text underline decoration-line-strong underline-offset-4 hover:decoration-accent"
                >
                  {gallery.event.title}
                </Link>
              </Meta>
            ) : null}
          </>
        }
        badges={
          gallery.isDemo && settings.showDemoLabels ? <DemoBadge /> : null
        }
        lead={gallery.description ? <p>{gallery.description}</p> : null}
      />
      <section aria-label="Photos" className="page-section pt-block!">
        <Container>
          {count ? (
            <PhotoGrid images={gallery.images} />
          ) : (
            <EmptyState
              title="No photos in this gallery yet"
              primary={{ label: "All photos", href: "/gallery" }}
            />
          )}
        </Container>
      </section>
      {others.length ? (
        <PageSection label="More galleries" band>
          <SectionHeader
            heading="More photos"
            link={{ label: "All photos", href: "/gallery" }}
          />
          <GalleryGrid galleries={others} showDemo={settings.showDemoLabels} />
        </PageSection>
      ) : null}
    </>
  );
}
