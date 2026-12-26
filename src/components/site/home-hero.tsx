import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Kaleidoscope } from "./kaleidoscope";
import { Mandala, mandalaSource } from "./mandala";
import { StringArt } from "./string-art";

type LinkLike = { label: string; href: string };
const present = (link: LinkLike) => link.label !== "" && link.href !== "";

/**
 * Home's opening: the headline, the booking action and the mandala. Below
 * 1024 px the mandala rises over the bottom line like a sun, so the next section
 * already shows; from 1024 px it stands whole beside the headline.
 */
export function HomeHero({
  id,
  title,
  titleAs: Title = "h1",
  body,
  primary,
  secondary,
  image,
}: {
  id?: string;
  title: ReactNode;
  titleAs?: "h1" | "h2";
  body?: string;
  primary: LinkLike;
  secondary: LinkLike;
  image?: { url: string; width: number; height: number } | null;
}) {
  return (
    <section
      id={id}
      data-hero
      className="group relative isolate overflow-hidden border-b border-line"
    >
      <Container className="page-grid items-center lg:min-h-[min(78svh,46rem)]">
        <div className="relative z-(--z-raised) col-span-full pt-9 pb-8 sm:pt-14 lg:col-span-7 lg:py-16">
          <Title className="max-w-[11ch] font-display text-home sm:max-w-[12ch]">
            {title}
          </Title>
          {body ? (
            <p className="mt-4 max-w-[46ch] text-lead text-pretty text-text/85 sm:mt-6 lg:max-w-[52ch]">
              {body}
            </p>
          ) : null}
          {present(primary) || present(secondary) ? (
            <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
              {present(primary) ? (
                <ButtonLink href={primary.href} size="lg">
                  {primary.label}
                </ButtonLink>
              ) : null}
              {present(secondary) ? (
                <ButtonLink href={secondary.href} variant="secondary" size="lg">
                  {secondary.label}
                </ButtonLink>
              ) : null}
            </div>
          ) : null}
        </div>
        <div
          aria-hidden
          className="col-span-full -mb-[46vw] lg:absolute lg:top-1/2 lg:right-gutter lg:mb-0 lg:w-[min(40vw,38rem,70svh)] lg:-translate-y-1/2 xl:right-[max(var(--gutter),calc((100vw-var(--container))/2+var(--gutter)))]"
        >
          {image ? (
            <div className="relative">
              <Mandala
                image={image}
                resolution={1200}
                open
                className="block w-full"
              />
              <Kaleidoscope
                src={mandalaSource(image, 1200)}
                className="absolute inset-0 size-full"
              />
            </div>
          ) : (
            <StringArt className="block w-full" />
          )}
        </div>
      </Container>
    </section>
  );
}
