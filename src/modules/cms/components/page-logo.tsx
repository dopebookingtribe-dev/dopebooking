import Image from "next/image";
import dominoLogo from "../assets/domino-logo.webp";
import mediaLogo from "../assets/media-logo.webp";
import peppinoLogo from "../assets/peppino-logo.webp";
import type { PageKey } from "../pages";
import { getImagesByIds, getSiteSettings } from "../queries";

/**
 * Sections with their own logo. The bundled artwork (white on transparent,
 * made for the dark background) shows until one is chosen in Site settings.
 */
const DOMINO = {
  setting: "marketLogo",
  artwork: dominoLogo,
  alt: "Domino logo",
} as const;
const MEDIA = {
  setting: "mediaLogo",
  artwork: mediaLogo,
  alt: "Pirouz logo",
} as const;
const PEPPINO = {
  setting: "peppinoLogo",
  artwork: peppinoLogo,
  alt: "Peppino Gallery logo",
} as const;

type Logo = typeof DOMINO | typeof MEDIA | typeof PEPPINO;
type Size = "hero" | "small";

const PAGE_LOGOS: Partial<Record<PageKey, { logo: Logo; size: Size }>> = {
  shop: { logo: DOMINO, size: "hero" },
  gallery: { logo: MEDIA, size: "hero" },
  videos: { logo: MEDIA, size: "hero" },
  // Small above the headline: the wall of artworks fills the other side.
  "art-gallery": { logo: PEPPINO, size: "small" },
  "art-exhibitions": { logo: PEPPINO, size: "hero" },
  "art-artists": { logo: PEPPINO, size: "hero" },
  "art-collaborate": { logo: PEPPINO, size: "hero" },
};

const SIZES: Record<Size, { sizes: string; className: string }> = {
  hero: {
    sizes: "(min-width: 1024px) 24rem, (min-width: 768px) 16rem, 12rem",
    className: "h-auto w-48 md:w-64 lg:w-96",
  },
  small: {
    sizes: "(min-width: 1024px) 11rem, 9rem",
    className: "h-auto w-36 lg:w-44",
  },
};

/** The `mark` for a page's opening section; undefined without a logo. */
export function pageLogo(page: PageKey) {
  const entry = PAGE_LOGOS[page];
  return entry ? <PageLogo {...entry} /> : undefined;
}

async function PageLogo({ logo, size }: { logo: Logo; size: Size }) {
  const { brand } = await getSiteSettings();
  const id = brand[logo.setting];
  const custom = id ? (await getImagesByIds([id]))[id] : undefined;
  return (
    <Image
      src={custom?.url ?? logo.artwork}
      width={custom?.width ?? logo.artwork.width}
      height={custom?.height ?? logo.artwork.height}
      alt={logo.alt}
      priority
      {...SIZES[size]}
    />
  );
}
