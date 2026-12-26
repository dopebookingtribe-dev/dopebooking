import type { Metadata } from "next";
import { pageLogo } from "@/modules/cms/components/page-logo";
import { PageSections } from "@/modules/cms/components/page-sections";
import { pageMetadata } from "@/modules/cms/metadata";
import { getPublishedPage } from "@/modules/cms/queries";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("art-gallery");
}

export default async function ArtGalleryPage() {
  const content = await getPublishedPage("art-gallery");
  return (
    <PageSections
      content={content}
      title="Peppino Gallery"
      mark={pageLogo("art-gallery")}
    />
  );
}
