import type { Metadata } from "next";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/ui/skeletons";
import { ArtArtistIndex } from "@/modules/art/components/art-sections";
import { PageSections } from "@/modules/cms/components/page-sections";
import { pageMetadata } from "@/modules/cms/metadata";
import { getPublishedPage } from "@/modules/cms/queries";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("art-artists");
}

async function Index({
  searchParams,
}: {
  searchParams: PageProps<"/art-gallery/artists">["searchParams"];
}) {
  const { d } = await searchParams;
  return <ArtArtistIndex discipline={typeof d === "string" ? d : undefined} />;
}

export default async function ArtArtistsPage({
  searchParams,
}: PageProps<"/art-gallery/artists">) {
  const content = await getPublishedPage("art-artists");
  return (
    <PageSections
      page="art-artists"
      content={content}
      title="Artists"
      builtins={{
        "art-artist-index": (
          <Suspense fallback={<ListSkeleton kind="products" count={4} />}>
            <Index searchParams={searchParams} />
          </Suspense>
        ),
      }}
    />
  );
}
