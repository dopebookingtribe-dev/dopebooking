import { Fragment, type ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { ArtSection } from "@/modules/art/components/art-sections";
import { collectImageIds, getImagesByIds, getSiteSettings } from "../queries";
import type { PageKey } from "../pages";
import { BUILTIN_BLOCKS, type BuiltinBlock, type PageContent } from "../schema";
import { CultureIndex } from "./culture-index";
import { pageFrame } from "./page-frame";
import {
  ArtistsSection,
  ContactSection,
  CtaSection,
  EditorialSection,
  EventsSection,
  FaqSection,
  GallerySection,
  HeroSection,
  PackagesSection,
  PortfolioSection,
  ProductsSection,
  ServicesSection,
  StatsSection,
  StepsSection,
  PostsSection,
  VideosSection,
} from "./sections";

/**
 * Renders a page's visible sections in order. Built-in blocks (directories,
 * forms) are supplied by the route, because they depend on the request.
 */
export async function PageSections({
  page,
  content,
  title,
  builtins: provided = {},
  preview = false,
}: {
  page: PageKey;
  content: PageContent;
  title: string;
  builtins?: Partial<Record<BuiltinBlock, ReactNode>>;
  preview?: boolean;
}) {
  const [images, settings] = await Promise.all([
    getImagesByIds(collectImageIds(content)),
    getSiteSettings(),
  ]);
  const frame = pageFrame(page);
  // Blocks that don't depend on the request are the same on every route.
  const builtins: typeof provided = {
    "culture-index": <CultureIndex />,
    ...provided,
  };
  const visible = content.sections.filter((section) => section.visible);
  const opening = visible[0];
  const startsWithHero =
    opening?.type === "hero" ||
    (opening?.type === "art" && opening.content.show === "wall");

  return (
    <>
      {startsWithHero ? null : <h1 className="sr-only">{title}</h1>}
      {visible.map((section, index) => {
        const props = {
          images,
          showDemo: settings.showDemoLabels,
          preview,
          first: index === 0,
        };
        switch (section.type) {
          case "hero":
            return (
              <HeroSection
                key={section.id}
                section={section}
                frame={index === 0 ? frame : undefined}
                {...props}
              />
            );
          case "artists":
            return (
              <ArtistsSection key={section.id} section={section} {...props} />
            );
          case "events":
            return (
              <EventsSection key={section.id} section={section} {...props} />
            );
          case "gallery":
            return (
              <GallerySection key={section.id} section={section} {...props} />
            );
          case "videos":
            return (
              <VideosSection key={section.id} section={section} {...props} />
            );
          case "posts":
            return (
              <PostsSection key={section.id} section={section} {...props} />
            );
          case "products":
            return (
              <ProductsSection key={section.id} section={section} {...props} />
            );
          case "services":
            return (
              <ServicesSection key={section.id} section={section} {...props} />
            );
          case "editorial":
            return (
              <EditorialSection key={section.id} section={section} {...props} />
            );
          case "packages":
            return (
              <PackagesSection key={section.id} section={section} {...props} />
            );
          case "stats":
            return (
              <StatsSection key={section.id} section={section} {...props} />
            );
          case "steps":
            return (
              <StepsSection key={section.id} section={section} {...props} />
            );
          case "cta":
            return <CtaSection key={section.id} section={section} {...props} />;
          case "portfolio":
            return (
              <PortfolioSection key={section.id} section={section} {...props} />
            );
          case "faq":
            return <FaqSection key={section.id} section={section} {...props} />;
          case "contact":
            return (
              <ContactSection key={section.id} section={section} {...props} />
            );
          case "art":
            return (
              <ArtSection
                key={section.id}
                section={section}
                title={title}
                frame={index === 0 ? frame : undefined}
                {...props}
              />
            );
          case "builtin": {
            const block = builtins[section.content.block];
            if (block) {
              return (
                <div key={section.id} id={section.id}>
                  {block}
                </div>
              );
            }
            return preview ? (
              <Container key={section.id} className="py-10">
                <p className="rounded-panel border border-dashed border-line-strong p-6 text-meta text-muted">
                  {BUILTIN_BLOCKS[section.content.block]} appears here.
                </p>
              </Container>
            ) : (
              <Fragment key={section.id} />
            );
          }
        }
      })}
    </>
  );
}
