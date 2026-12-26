import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSections } from "@/modules/cms/components/page-sections";
import { pageMetadata } from "@/modules/cms/metadata";
import { getPublishedPage } from "@/modules/cms/queries";
import { ListSkeleton } from "@/components/ui/skeletons";
import { ArtistDirectory } from "@/modules/artists/components/artist-directory";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("artists");
}

export default async function ArtistsPage({
  searchParams,
}: PageProps<"/artists">) {
  const content = await getPublishedPage("artists");
  return (
    <PageSections
      page="artists"
      content={content}
      title="Artists"
      builtins={{
        "artist-directory": (
          <Suspense fallback={<ListSkeleton kind="artists" />}>
            <ArtistDirectory searchParams={searchParams} />
          </Suspense>
        ),
      }}
    />
  );
}
