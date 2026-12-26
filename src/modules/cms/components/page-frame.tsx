import Image from "next/image";
import type { HeroTabs } from "@/components/site/page-hero";
import dominoLogo from "../assets/domino-logo.webp";
import mediaLogo from "../assets/media-logo.webp";
import peppinoLogo from "../assets/peppino-logo.webp";
import { PAGES, type PageKey } from "../pages";
import { getImagesByIds, getSiteSettings } from "../queries";

/*
 * What belongs to a page's opening besides its editable text: the section's
 * own logo, the tabs it shares with its sister pages, and whether its hero
 * picture shows as a photo or turned into a mandala.
 */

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

const LOGOS: Partial<Record<PageKey, Logo>> = {
  shop: DOMINO,
  gallery: MEDIA,
  videos: MEDIA,
  "art-gallery": PEPPINO,
  "art-exhibitions": PEPPINO,
  "art-artists": PEPPINO,
  "art-collaborate": PEPPINO,
};

const TABS: { label: string; items: { page: PageKey; label: string }[] }[] = [
  {
    label: "Media",
    items: [
      { page: "gallery", label: "Photos" },
      { page: "videos", label: "Videos" },
    ],
  },
  {
    label: "Peppino Gallery",
    items: [
      { page: "art-gallery", label: "The gallery" },
      { page: "art-exhibitions", label: "Exhibitions" },
      { page: "art-artists", label: "Artists" },
      { page: "art-collaborate", label: "Collaborate" },
    ],
  },
  {
    label: "Festival services",
    items: [
      { page: "services", label: "All services" },
      { page: "promotion", label: "Promotion" },
      { page: "catering", label: "Catering" },
      { page: "production", label: "Photo and video" },
    ],
  },
];

/** Pages about something you can see: their picture stays a photo. */
const PHOTO_PAGES: PageKey[] = ["events", "news", "sell"];

/** Tabs of the section a page belongs to, with that page marked as open. */
export function sectionTabs(page: PageKey): HeroTabs | null {
  const group = TABS.find((tabs) => tabs.items.some((i) => i.page === page));
  return group
    ? {
        label: group.label,
        items: group.items.map((item) => ({
          href: PAGES[item.page].path,
          label: item.label,
          current: item.page === page,
        })),
      }
    : null;
}

export function pageFrame(page: PageKey) {
  const logo = LOGOS[page];
  return {
    emblem: logo ? <SectionLogo logo={logo} /> : undefined,
    tabs: sectionTabs(page),
    compactPicture: PHOTO_PAGES.includes(page)
      ? ("photo" as const)
      : ("mandala" as const),
  };
}

export type PageFrame = ReturnType<typeof pageFrame>;

async function SectionLogo({ logo }: { logo: Logo }) {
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
      sizes="(min-width: 1024px) 14rem, (min-width: 768px) 10rem, 6rem"
      className="size-full object-contain"
    />
  );
}
