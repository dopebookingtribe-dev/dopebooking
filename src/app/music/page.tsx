import type { Metadata } from "next";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/ui/skeletons";
import { PageSections } from "@/modules/cms/components/page-sections";
import { pageMetadata } from "@/modules/cms/metadata";
import { getPublishedPage } from "@/modules/cms/queries";
import { MusicStore } from "@/modules/music/components/music-store";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("music");
}

export default async function MusicPage({ searchParams }: PageProps<"/music">) {
  const content = await getPublishedPage("music");
  return (
    <PageSections
      page="music"
      content={content}
      title="Music"
      builtins={{
        "music-store": (
          <Suspense fallback={<ListSkeleton count={2} filters={false} />}>
            <MusicStore searchParams={searchParams} />
          </Suspense>
        ),
      }}
    />
  );
}
