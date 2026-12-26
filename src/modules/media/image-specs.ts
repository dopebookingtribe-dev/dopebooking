import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "./constants";

/*
 * Every place on the site that shows an uploaded image, with the size to
 * design it at. The admin upload guides, the upload checks and the
 * Media & Image Guidelines page all read this file, and the front end takes
 * its fixed image frames from CONTAINERS below, so the advice and the real
 * layout can't drift apart. When a layout changes, change it here.
 *
 * Sizes on screen are CSS pixels at the reference widths below, measured in
 * the browser. Recommended sizes are about twice the largest size on screen,
 * so photos stay sharp on high-density (retina) displays.
 */

/** The Media & Image Guidelines page in the admin. */
export const GUIDELINES_PATH = "/admin/media/guidelines";

// ---------------------------------------------------------------------------
// Devices and breakpoints
// ---------------------------------------------------------------------------

export type Device = "desktop" | "tablet" | "mobile";

export const DEVICES: Record<Device, { label: string; width: number }> = {
  desktop: { label: "Desktop", width: 1440 },
  tablet: { label: "Tablet", width: 768 },
  mobile: { label: "Mobile", width: 390 },
};

/** Tailwind's default breakpoints, used by the CONTAINERS classes. */
const BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280 } as const;

// ---------------------------------------------------------------------------
// Fixed image frames used by the front end
// ---------------------------------------------------------------------------

/**
 * Aspect-ratio classes of every fixed-shape image frame on the site.
 * Components use these strings directly; the guides read the same strings.
 */
export const CONTAINERS = {
  artistLens: "aspect-square",
  lineupTile: "aspect-square",
  eventShowcase: "aspect-[4/5] sm:aspect-[16/9]",
  eventCompact: "aspect-[3/2]",
  eventRow: "aspect-[3/2]",
  galleryCard: "aspect-[3/2]",
  video: "aspect-video",
  productCard: "aspect-[4/5]",
  productLead: "aspect-square",
  productThumb: "aspect-square",
  releaseCover: "aspect-square",
  serviceTile: "aspect-[4/3]",
  serviceRow: "aspect-[3/2]",
  portfolio: "aspect-[4/5]",
  editorial: "aspect-[5/4]",
  culturePoster: "aspect-[4/3] md:aspect-[4/5]",
  artArch: "aspect-[3/4]",
  artExhibitionFeature: "aspect-[4/5] sm:aspect-[16/9]",
  artExhibitionCard: "aspect-[4/5]",
  newsLead: "aspect-[3/2]",
  newsArticle: "aspect-[16/9] lg:aspect-[21/9]",
  newsCard: "aspect-[3/2]",
} as const;

export type ContainerKey = keyof typeof CONTAINERS;

function parseAspect(token: string): number | null {
  if (token === "aspect-square") return 1;
  if (token === "aspect-video") return 16 / 9;
  const match = /^aspect-\[(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\]$/.exec(token);
  return match ? Number(match[1]) / Number(match[2]) : null;
}

/** The aspect ratio a CONTAINERS class string gives at a screen width. */
export function containerRatio(classes: string, width: number): number {
  let ratio: number | null = null;
  let applied = -1;
  for (const token of classes.split(/\s+/)) {
    const [prefix, rest] = token.includes(":")
      ? (token.split(":") as [keyof typeof BREAKPOINTS, string])
      : [null, token];
    const min = prefix ? BREAKPOINTS[prefix] : 0;
    const value = parseAspect(rest);
    if (value !== null && width >= min && min >= applied) {
      ratio = value;
      applied = min;
    }
  }
  if (ratio === null) throw new Error(`No aspect ratio in "${classes}"`);
  return ratio;
}

// ---------------------------------------------------------------------------
// Separate mobile images (art direction)
// ---------------------------------------------------------------------------

/**
 * When a placement has its own mobile image, this decides which screens get
 * it. `media` feeds <source media>, `focus` swaps the focus point to match.
 */
export const ART_DIRECTION = {
  belowMd: {
    media: "(max-width: 767.98px)",
    focus: "max-md:[object-position:var(--focus-mobile)]",
    label: "screens narrower than 768 px (phones)",
  },
  belowSm: {
    media: "(max-width: 639.98px)",
    focus: "max-sm:[object-position:var(--focus-mobile)]",
    label: "screens narrower than 640 px (phones)",
  },
} as const;

export type ArtDirection = keyof typeof ART_DIRECTION;

/** Props for <Picture mobile>: the phone photo and where it applies. */
export function mobileSource<T extends { url: string; alt: string }>(
  image: T | null | undefined,
  when: ArtDirection,
) {
  return image
    ? {
        image,
        media: ART_DIRECTION[when].media,
        focusClass: ART_DIRECTION[when].focus,
      }
    : null;
}

// ---------------------------------------------------------------------------
// Specs
// ---------------------------------------------------------------------------

export type Size = readonly [width: number, height: number];

export type Frame = {
  /** Where the frame appears, e.g. "Artist card". */
  label: string;
  device: Device;
  /**
   * Frame shape: a CONTAINERS key, a width ÷ height ratio, a [min, max]
   * range for frames that follow the screen height, or "natural" when the
   * photo keeps its own shape.
   */
  ratio: ContainerKey | number | readonly [number, number] | "natural";
  /** Size on screen in CSS pixels at the device's reference width. */
  shown?: Size | number;
  shape?: "circle";
  /** Hover zoom; whatever it pushes out of view counts as cropped. */
  zoom?: number;
  /** Not shown on this device. */
  hidden?: boolean;
  /** Only when the separate mobile image is missing. */
  fallback?: boolean;
  /** Which screens get the mobile image here (mobile specs only). */
  when?: ArtDirection;
};

export type Box = { x: number; y: number; w: number; h: number };

export type ImageSpec = {
  id: ImageSpecId;
  group: GroupKey;
  title: string;
  /** Where visitors see it. */
  where: string;
  /** Where staff upload or choose it. */
  upload: { label: string; href?: string };
  /** Size to design at. */
  size: Size;
  /** Below this the photo looks soft on large screens. */
  min: Size;
  /**
   * crop: fills a fixed frame, edges cut off.
   * full: shown whole at its own shape.
   * texture: drawn into the kaleidoscope; the shape doesn't matter.
   */
  fit: "crop" | "full" | "texture";
  /** Any shape is fine (only the size is checked). */
  anyRatio?: boolean;
  frames: Frame[];
  /** How it is cropped or resized, in plain words. */
  crop: string;
  /** Where text sits on top of the photo, in % of the design canvas. */
  text?: Box & { label: string };
  /** A separate upload for phones. */
  mobile?: ImageSpecId;
  /** This is the phone version of another spec, used instead of it. */
  fallbackFor?: ImageSpecId;
  /** Soft file-size limit: the original file is loaded as is. */
  heavy?: number;
  tips?: string[];
  /** Front-end files that draw it. */
  code: string[];
};

export const GROUPS = {
  headers: {
    title: "Page headers and banners",
    body: "Hero banners and call-to-action banners on every editable page (Home, About, Services, Shop, Music…). Chosen from the media library in Admin, Pages.",
  },
  sections: {
    title: "Page content sections",
    body: "Services, text-and-image, portfolio and photo gallery sections in the page builder.",
  },
  artists: {
    title: "Artists",
    body: "Artist directory, profile pages, featured artists and event lineups.",
  },
  events: {
    title: "Events",
    body: "Event showcase cards, event lists and the event page header.",
  },
  galleries: {
    title: "Photo galleries",
    body: "Festival photo sets on /gallery.",
  },
  videos: { title: "Videos", body: "Aftermovies and sets on /videos." },
  shop: {
    title: "Domino Market",
    body: "Products and seller storefronts. Uploaded by sellers in their dashboard.",
  },
  music: {
    title: "Music",
    body: "Release artwork in the music store. Uploaded by artists in their dashboard.",
  },
  art: {
    title: "Peppino Gallery",
    body: "Visual artists, exhibitions, artworks and partner logos on /art-gallery. Artworks are never cropped; photography around them is.",
  },
  news: {
    title: "News",
    body: "Post covers on /news, the article page and Latest news sections. Chosen from the media library in Admin, News.",
  },
  sharing: {
    title: "Search and social sharing",
    body: "The preview image when a page is shared in chats and social apps.",
  },
} as const;

export type GroupKey = keyof typeof GROUPS;

const ids = [
  "hero-photo",
  "hero-photo-mobile",
  "hero-kaleidoscope",
  "hero-split",
  "hero-compact",
  "cta-photo",
  "cta-photo-mobile",
  "services-tile",
  "services-row",
  "editorial-photo",
  "portfolio-photo",
  "portfolio-project",
  "gallery-section",
  "artist-portrait",
  "artist-cover",
  "artist-photo",
  "event-cover",
  "event-cover-mobile",
  "gallery-photo",
  "video-poster",
  "product-photo",
  "seller-logo",
  "music-cover",
  "art-portrait",
  "art-cover",
  "art-exhibition-cover",
  "art-exhibition-cover-mobile",
  "art-exhibition-photo",
  "art-artwork",
  "art-partner-logo",
  "news-cover",
  "brand-logo",
  "market-logo",
  "media-logo",
  "peppino-logo",
  "share-image",
] as const;

export type ImageSpecId = (typeof ids)[number];

const PAGES_UPLOAD = { label: "Admin → Pages → section", href: "/admin/pages" };

const specs: Omit<ImageSpec, "id">[] = [
  // ----- Page headers -----------------------------------------------------
  {
    group: "headers",
    title: "Page opening: wide photo",
    where:
      "Beside the title when a page opens with a photo (wide shots). Below 1024 px it becomes a band under the title.",
    upload: { ...PAGES_UPLOAD, label: "Admin → Pages → Hero banner → Photo" },
    size: [1800, 1200],
    min: [1200, 800],
    fit: "crop",
    frames: [
      {
        label: "Beside the title",
        device: "desktop",
        ratio: [1.33, 1.8],
        shown: [595, 336],
      },
      {
        label: "Band under the title",
        device: "tablet",
        ratio: 3,
        shown: [768, 256],
      },
      {
        label: "Band under the title, if no phone photo",
        device: "mobile",
        ratio: 2.44,
        shown: [390, 160],
        fallback: true,
      },
    ],
    crop: "Runs from the middle of the page to the right edge of the window. Its height follows the text beside it, so the top and bottom or the sides are trimmed; small screens show a wide band. The focus point you set in the media library decides what stays in view.",
    mobile: "hero-photo-mobile",
    tips: [
      "Choose a photo with its subject across the middle: small screens keep only a wide strip.",
    ],
    code: [
      "src/modules/cms/components/sections.tsx (HeroSection)",
      "src/components/site/page-hero.tsx",
    ],
  },
  {
    group: "headers",
    title: "Page opening: photo for phones",
    where:
      "Replaces the photo of the page opening on screens narrower than 768 px. Optional: without it they show the main photo, cropped to its focus point.",
    upload: {
      ...PAGES_UPLOAD,
      label: "Admin → Pages → Hero banner → Photo for phones",
    },
    size: [1500, 600],
    min: [1000, 400],
    fit: "crop",
    frames: [
      {
        label: "Band under the title",
        device: "mobile",
        ratio: [2.4, 3],
        shown: [390, 160],
        when: "belowMd",
      },
    ],
    crop: "A wide band under the title. Larger phones trim a little from the top and bottom.",
    fallbackFor: "hero-photo",
    code: [
      "src/modules/cms/components/sections.tsx (HeroSection)",
      "src/components/site/page-hero.tsx",
    ],
  },
  {
    group: "headers",
    title: "Home opening: mandala",
    where:
      "The large mandala on Home (“Home opening: large mandala made from a photo”). Pointing at it turns it.",
    upload: { ...PAGES_UPLOAD, label: "Admin → Pages → Hero banner → Photo" },
    size: [2000, 2000],
    min: [1200, 1200],
    fit: "texture",
    anyRatio: true,
    frames: [
      {
        label: "Mandala",
        device: "desktop",
        ratio: 1,
        shown: 576,
        shape: "circle",
      },
      {
        label: "Mandala",
        device: "tablet",
        ratio: 1,
        shown: 399,
        shape: "circle",
      },
      {
        label: "Mandala, upper half",
        device: "mobile",
        ratio: 1,
        shown: 354,
        shape: "circle",
      },
    ],
    crop: "Never shown as a normal photo. The middle of the photo is mirrored into twelve wedges, so any shape works and faces are not recognisable.",
    tips: [
      "Bold colours, bright light and fine detail make the best patterns.",
      "Avoid text and logos: they turn into noise.",
    ],
    code: [
      "src/components/site/home-hero.tsx",
      "src/components/site/mandala.tsx",
      "src/components/site/kaleidoscope.tsx",
    ],
  },
  {
    group: "headers",
    title: "Page opening: photo",
    where:
      "Beside the title when a page opens with a photo (About and the service pages by default). Below 1024 px it becomes a band under the title.",
    upload: { ...PAGES_UPLOAD, label: "Admin → Pages → Hero banner → Photo" },
    size: [1800, 1200],
    min: [1200, 800],
    fit: "crop",
    frames: [
      {
        label: "Beside the title",
        device: "desktop",
        ratio: [1.33, 1.8],
        shown: [595, 336],
      },
      {
        label: "Band under the title",
        device: "tablet",
        ratio: 3,
        shown: [768, 256],
      },
      {
        label: "Band under the title, if no phone photo",
        device: "mobile",
        ratio: 2.44,
        shown: [390, 160],
        fallback: true,
      },
    ],
    crop: "Runs from the middle of the page to the right edge of the window. Its height follows the text beside it, so the top and bottom or the sides are trimmed; small screens show a wide band. The focus point decides what stays in view.",
    code: [
      "src/modules/cms/components/sections.tsx (HeroSection)",
      "src/components/site/page-hero.tsx",
    ],
  },
  {
    group: "headers",
    title: "Page opening: logo or mandala",
    where:
      "“Page opening with the section's logo or a mandala”: the photo becomes a small mandala beside the title (Artists, Music). Events, News and Sell with us show it as a photo instead, and pages with their own logo show the logo.",
    upload: { ...PAGES_UPLOAD, label: "Admin → Pages → Hero banner → Photo" },
    size: [1600, 1600],
    min: [1200, 1200],
    fit: "texture",
    anyRatio: true,
    frames: [
      {
        label: "Mandala",
        device: "desktop",
        ratio: 1,
        shown: 224,
        shape: "circle",
      },
      {
        label: "Photo beside the title (Events, News, Sell)",
        device: "desktop",
        ratio: [1.33, 1.8],
        shown: [595, 336],
      },
      {
        label: "Mandala",
        device: "tablet",
        ratio: 1,
        shown: 160,
        shape: "circle",
      },
      {
        label: "Photo band (Events, News, Sell)",
        device: "tablet",
        ratio: 3,
        shown: [768, 256],
      },
      {
        label: "Mandala",
        device: "mobile",
        ratio: 1,
        shown: 88,
        shape: "circle",
      },
      {
        label: "Photo band (Events, News, Sell)",
        device: "mobile",
        ratio: 2.44,
        shown: [390, 160],
      },
    ],
    crop: "As a mandala any shape works: the middle of the photo is mirrored into twelve wedges. As a photo it is cropped like the other page openings, so keep the subject across the middle.",
    code: [
      "src/modules/cms/components/sections.tsx (HeroSection)",
      "src/components/site/mandala.tsx",
      "src/components/site/page-hero.tsx",
      "src/modules/cms/components/page-frame.tsx",
    ],
  },
  {
    group: "headers",
    title: "Call to action: photo",
    where:
      "Beside the closing banner's heading and buttons when its background is “Photo”. Screens 768 px and wider.",
    upload: {
      ...PAGES_UPLOAD,
      label: "Admin → Pages → Call to action → Photo",
    },
    size: [1600, 1000],
    min: [1200, 750],
    fit: "crop",
    frames: [
      {
        label: "Beside the text",
        device: "desktop",
        ratio: [1.4, 2.1],
        shown: [595, 340],
      },
      {
        label: "Beside the text",
        device: "tablet",
        ratio: [0.8, 1.3],
        shown: [300, 300],
      },
      {
        label: "Band under the text, if no phone photo",
        device: "mobile",
        ratio: 1.74,
        shown: [390, 224],
        fallback: true,
      },
    ],
    crop: "Fills the right part of the banner up to the window's edge; its height follows the text, so it is cropped to fit around the focus point.",
    mobile: "cta-photo-mobile",
    code: ["src/modules/cms/components/sections.tsx (CtaSection)"],
  },
  {
    group: "headers",
    title: "Call to action: photo for phones",
    where:
      "Replaces the call-to-action photo on screens narrower than 768 px. Optional: without it phones show the main photo, cropped to its focus point.",
    upload: {
      ...PAGES_UPLOAD,
      label: "Admin → Pages → Call to action → Photo for phones",
    },
    size: [1400, 800],
    min: [960, 549],
    fit: "crop",
    frames: [
      {
        label: "Band under the text",
        device: "mobile",
        ratio: [1.7, 2.9],
        shown: [390, 224],
        when: "belowMd",
      },
    ],
    crop: "A band under the text. Larger phones trim the top and bottom.",
    fallbackFor: "cta-photo",
    code: ["src/modules/cms/components/sections.tsx (CtaSection)"],
  },

  // ----- Page content sections ----------------------------------------------
  {
    group: "sections",
    title: "Services: tiles",
    where: "Each service in a Services section with the “Tiles” layout.",
    upload: { ...PAGES_UPLOAD, label: "Admin → Pages → Services → Photo" },
    size: [1200, 900],
    min: [800, 600],
    fit: "crop",
    frames: [
      {
        label: "Tile",
        device: "desktop",
        ratio: "serviceTile",
        shown: [418, 314],
        zoom: 1.03,
      },
      {
        label: "Tile",
        device: "tablet",
        ratio: "serviceTile",
        shown: [224, 168],
        zoom: 1.03,
      },
      {
        label: "Tile",
        device: "mobile",
        ratio: "serviceTile",
        shown: [354, 265],
      },
    ],
    crop: "Cropped to 4:3 on every screen; zooms in slightly on hover.",
    code: ["src/modules/cms/components/sections.tsx (ServicesSection)"],
  },
  {
    group: "sections",
    title: "Services: rows",
    where:
      "Photo at the start of each row in a Services section with the “Rows” layout.",
    upload: { ...PAGES_UPLOAD, label: "Admin → Pages → Services → Photo" },
    size: [1200, 800],
    min: [800, 533],
    fit: "crop",
    frames: [
      {
        label: "Row photo",
        device: "desktop",
        ratio: "serviceRow",
        shown: [418, 279],
        zoom: 1.03,
      },
      {
        label: "Row photo",
        device: "tablet",
        ratio: "serviceRow",
        shown: [254, 169],
        zoom: 1.03,
      },
      {
        label: "Row photo",
        device: "mobile",
        ratio: "serviceRow",
        shown: [354, 236],
      },
    ],
    crop: "Cropped to 3:2 on every screen; zooms in slightly on hover.",
    code: ["src/modules/cms/components/sections.tsx (ServicesSection)"],
  },
  {
    group: "sections",
    title: "Text and image",
    where: "Photo beside the text in a “Text and image” section.",
    upload: {
      ...PAGES_UPLOAD,
      label: "Admin → Pages → Text and image → Photo",
    },
    size: [1500, 1200],
    min: [1000, 800],
    fit: "crop",
    frames: [
      {
        label: "Beside the text",
        device: "desktop",
        ratio: "editorial",
        shown: [641, 513],
      },
      {
        label: "Beside the text",
        device: "tablet",
        ratio: "editorial",
        shown: [345, 276],
      },
      {
        label: "Above the text",
        device: "mobile",
        ratio: "editorial",
        shown: [354, 283],
      },
    ],
    crop: "Cropped to 5:4 on every screen.",
    code: ["src/modules/cms/components/sections.tsx (EditorialSection)"],
  },
  {
    group: "sections",
    title: "Portfolio item",
    where: "Each item (work sample or person) in a Portfolio section.",
    upload: { ...PAGES_UPLOAD, label: "Admin → Pages → Portfolio → Photo" },
    size: [1080, 1350],
    min: [720, 900],
    fit: "crop",
    frames: [
      {
        label: "Card",
        device: "desktop",
        ratio: "portfolio",
        shown: [418, 523],
      },
      {
        label: "Card",
        device: "tablet",
        ratio: "portfolio",
        shown: [345, 431],
      },
      {
        label: "Card",
        device: "mobile",
        ratio: "portfolio",
        shown: [354, 442],
      },
    ],
    crop: "Cropped to 4:5 (portrait) on every screen.",
    code: ["src/modules/cms/components/sections.tsx (PortfolioSection)"],
  },
  {
    group: "sections",
    title: "Portfolio project",
    where:
      "The large photo of each project in a Portfolio section with the Projects layout, and the row of photos under it.",
    upload: { ...PAGES_UPLOAD, label: "Admin → Pages → Portfolio → Photo" },
    size: [1800, 1350],
    min: [1200, 900],
    fit: "full",
    anyRatio: true,
    frames: [
      {
        label: "Large photo",
        device: "desktop",
        ratio: "natural",
        shown: 865,
      },
      { label: "Large photo", device: "tablet", ratio: "natural", shown: 704 },
      { label: "Large photo", device: "mobile", ratio: "natural", shown: 354 },
    ],
    crop: "Shown whole, up to 2:1 wide. Portrait photos are cropped to 6:5 around their focus point, so use a landscape photo here. The photos in the row below are never cropped.",
    code: ["src/modules/cms/components/portfolio-projects.tsx"],
  },
  {
    group: "sections",
    title: "Photo gallery section",
    where:
      "Photos in a page's Photo gallery section, as a mosaic or a sideways-scrolling filmstrip.",
    upload: {
      ...PAGES_UPLOAD,
      label: "Admin → Pages → Photo gallery → Photos",
    },
    size: [2400, 1600],
    min: [1600, 1067],
    fit: "crop",
    anyRatio: true,
    frames: [
      {
        label: "Mosaic, large",
        device: "desktop",
        ratio: 1.13,
        shown: [648, 572],
      },
      {
        label: "Mosaic, small",
        device: "desktop",
        ratio: 1.14,
        shown: [318, 280],
      },
      {
        label: "Mosaic, wide",
        device: "desktop",
        ratio: 2.31,
        shown: [648, 280],
      },
      { label: "Mosaic, large", device: "tablet", ratio: 1, shown: [349, 350] },
      {
        label: "Mosaic, wide",
        device: "tablet",
        ratio: 2.07,
        shown: [349, 169],
      },
      {
        label: "Mosaic, large",
        device: "mobile",
        ratio: 1.16,
        shown: [354, 304],
      },
      {
        label: "Mosaic, small",
        device: "mobile",
        ratio: 1.17,
        shown: [173, 148],
      },
      {
        label: "Mosaic, wide",
        device: "mobile",
        ratio: 2.39,
        shown: [354, 148],
      },
      {
        label: "Filmstrip",
        device: "desktop",
        ratio: "natural",
        shown: [683, 384],
      },
    ],
    crop: "From three photos the mosaic crops each one to a near-square or a wide strip, around its focus point. One or two photos, the filmstrip and the full-screen viewer show them whole.",
    tips: ["Landscape and portrait photos can be mixed."],
    code: [
      "src/modules/cms/components/sections.tsx (GallerySection)",
      "src/modules/galleries/components/photo-grid.tsx",
    ],
  },

  // ----- Artists --------------------------------------------------------------
  {
    group: "artists",
    title: "Artist portrait",
    where:
      "Round portrait on artist cards, featured artists, the profile and booking pages and event lineups; the share preview of the profile.",
    upload: {
      label: "Admin → Artists → artist → Photos → Portrait",
      href: "/admin/artists",
    },
    size: [1200, 1200],
    min: [800, 800],
    fit: "crop",
    frames: [
      {
        label: "Profile and featured artist",
        device: "desktop",
        ratio: "artistLens",
        shown: 418,
        shape: "circle",
        zoom: 1.03,
      },
      {
        label: "Artist card",
        device: "desktop",
        ratio: "artistLens",
        shown: 307,
        shape: "circle",
        zoom: 1.03,
      },
      {
        label: "Event lineup",
        device: "desktop",
        ratio: "lineupTile",
        shown: 80,
        shape: "circle",
      },
      {
        label: "Profile",
        device: "tablet",
        ratio: "artistLens",
        shown: 288,
        shape: "circle",
      },
      {
        label: "Featured artist",
        device: "tablet",
        ratio: "artistLens",
        shown: 254,
        shape: "circle",
        zoom: 1.03,
      },
      {
        label: "Event lineup",
        device: "tablet",
        ratio: "lineupTile",
        shown: 80,
        shape: "circle",
      },
      {
        label: "Profile and featured artist",
        device: "mobile",
        ratio: "artistLens",
        shown: 262,
        shape: "circle",
      },
      {
        label: "Artist card",
        device: "mobile",
        ratio: "artistLens",
        shown: 170,
        shape: "circle",
      },
      {
        label: "Event lineup",
        device: "mobile",
        ratio: "lineupTile",
        shown: 64,
        shape: "circle",
      },
    ],
    crop: "Cropped to a circle everywhere, so the corners never show. Keep the face centred.",
    code: [
      "src/modules/artists/components/artist-card.tsx (ArtistLens)",
      "src/app/events/[slug]/page.tsx (lineup)",
    ],
  },
  {
    group: "artists",
    title: "Artist cover",
    where: "The first picture in the photo section of the artist's profile.",
    upload: {
      label: "Admin → Artists → artist → Photos → Cover",
      href: "/admin/artists",
    },
    size: [2400, 1600],
    min: [1600, 1067],
    fit: "full",
    anyRatio: true,
    frames: [
      {
        label: "Profile photos",
        device: "desktop",
        ratio: "natural",
        shown: [498, 323],
      },
      {
        label: "Profile photos",
        device: "tablet",
        ratio: "natural",
        shown: [266, 173],
      },
      {
        label: "Profile photos",
        device: "mobile",
        ratio: "natural",
        shown: [354, 230],
      },
    ],
    crop: "Shown whole at its own shape, next to the other photos, and full screen when opened.",
    tips: ["A wide stage or crowd shot makes a good start."],
    code: [
      "src/app/artists/[slug]/page.tsx",
      "src/modules/galleries/components/photo-grid.tsx",
    ],
  },
  {
    group: "artists",
    title: "Artist profile photos",
    where:
      "Every other artist photo: the photo section on the profile, opening full screen.",
    upload: {
      label: "Admin → Artists → artist → Photos",
      href: "/admin/artists",
    },
    size: [2400, 1600],
    min: [1600, 1067],
    fit: "full",
    anyRatio: true,
    frames: [
      {
        label: "Profile photos",
        device: "desktop",
        ratio: "natural",
        shown: [498, 323],
      },
      {
        label: "Profile photos",
        device: "tablet",
        ratio: "natural",
        shown: [266, 173],
      },
      {
        label: "Profile photos",
        device: "mobile",
        ratio: "natural",
        shown: [354, 265],
      },
    ],
    crop: "Shown whole: each photo keeps its own shape on the profile and in the viewer.",
    code: [
      "src/app/artists/[slug]/page.tsx",
      "src/modules/galleries/components/photo-grid.tsx",
    ],
  },

  // ----- Events ---------------------------------------------------------------
  {
    group: "events",
    title: "Event cover",
    where:
      "Event cards and lists (Home, Events), the event page header and the event's share preview.",
    upload: {
      label: "Admin → Events → event → Cover image",
      href: "/admin/events",
    },
    size: [2400, 1350],
    min: [1600, 900],
    fit: "crop",
    frames: [
      {
        label: "Single event, large card",
        device: "desktop",
        ratio: "eventShowcase",
        shown: [863, 485],
      },
      {
        label: "Event card",
        device: "desktop",
        ratio: "eventCompact",
        shown: [641, 427],
      },
      {
        label: "Event page header",
        device: "desktop",
        ratio: [1.334, 1.8],
        shown: [595, 365],
      },
      {
        label: "List row",
        device: "desktop",
        ratio: "eventRow",
        shown: [196, 131],
      },
      {
        label: "Event page header",
        device: "tablet",
        ratio: 3,
        shown: [768, 256],
      },
      {
        label: "Event card",
        device: "tablet",
        ratio: "eventCompact",
        shown: [345, 230],
      },
      {
        label: "Event page header",
        device: "mobile",
        ratio: 2.44,
        shown: [390, 160],
      },
      {
        label: "Event card",
        device: "mobile",
        ratio: "eventCompact",
        shown: [354, 236],
      },
      {
        label: "Single event, large card, if no phone cover",
        device: "mobile",
        ratio: "eventShowcase",
        shown: [354, 443],
        fallback: true,
      },
    ],
    crop: "Cards crop it to 3:2 or 16:9; the page header takes a wide band on small screens, so the top and bottom are often cut off. The date badge sits in the lower left of cards.",
    text: { x: 0, y: 78, w: 16, h: 22, label: "Date badge" },
    mobile: "event-cover-mobile",
    tips: ["Flyers with lots of text don't crop well: use a photo or artwork."],
    code: [
      "src/modules/events/components/event-feature.tsx",
      "src/modules/events/components/event-row.tsx",
      "src/app/events/[slug]/page.tsx",
    ],
  },
  {
    group: "events",
    title: "Event cover for phones",
    where:
      "Optional portrait cover for the large card on phones, shown while one event leads the page. Without it, the main cover is cropped to its focus point.",
    upload: {
      label: "Admin → Events → event → Cover image → Phone cover",
      href: "/admin/events",
    },
    size: [1440, 1800],
    min: [1080, 1350],
    fit: "crop",
    frames: [
      {
        label: "Single event, large card",
        device: "mobile",
        ratio: "eventShowcase",
        shown: [354, 443],
        when: "belowSm",
      },
    ],
    crop: "Shown whole at 4:5. The date badge sits in the lower left.",
    fallbackFor: "event-cover",
    code: ["src/modules/events/components/event-feature.tsx"],
  },

  // ----- Galleries ------------------------------------------------------------
  {
    group: "galleries",
    title: "Gallery photo",
    where:
      "Photos in a festival gallery: whole pictures in rows, opening in a full-screen viewer. The photo you make the cover also appears on gallery cards.",
    upload: {
      label: "Admin → Galleries → gallery → Photos",
      href: "/admin/galleries",
    },
    size: [2400, 1600],
    min: [1600, 1067],
    fit: "full",
    anyRatio: true,
    frames: [
      {
        label: "Gallery page",
        device: "desktop",
        ratio: "natural",
        shown: [607, 405],
      },
      {
        label: "Cover card",
        device: "desktop",
        ratio: "galleryCard",
        shown: [641, 427],
      },
      {
        label: "Gallery page",
        device: "tablet",
        ratio: "natural",
        shown: [325, 217],
      },
      {
        label: "Cover card",
        device: "tablet",
        ratio: "galleryCard",
        shown: [345, 230],
      },
      {
        label: "Gallery page",
        device: "mobile",
        ratio: "natural",
        shown: [354, 236],
      },
      {
        label: "Cover card",
        device: "mobile",
        ratio: "galleryCard",
        shown: [354, 236],
      },
    ],
    crop: "Shown whole, never cropped, on the gallery page and in the viewer. The cover is cropped to 3:2 on gallery cards.",
    tips: [
      "Any shape works: 3:2 landscape (2400 × 1600) or portrait (1600 × 2400).",
    ],
    code: [
      "src/modules/galleries/components/photo-grid.tsx",
      "src/modules/galleries/components/gallery-card.tsx",
    ],
  },

  // ----- Videos ---------------------------------------------------------------
  {
    group: "videos",
    title: "Video poster",
    where:
      "Shown before a video plays, on video cards and on the video page. Vimeo videos need one; other sources use their own thumbnail.",
    upload: {
      label: "Admin → Videos → video → Poster image",
      href: "/admin/videos",
    },
    size: [1920, 1080],
    min: [1280, 720],
    fit: "crop",
    frames: [
      {
        label: "Player",
        device: "desktop",
        ratio: "video",
        shown: [1170, 658],
      },
      {
        label: "Video card",
        device: "desktop",
        ratio: "video",
        shown: [641, 361],
      },
      { label: "Player", device: "tablet", ratio: "video", shown: [709, 399] },
      { label: "Player", device: "mobile", ratio: "video", shown: [354, 199] },
    ],
    crop: "Matches the 16:9 player exactly, so nothing is cut off. The play button covers the centre.",
    text: { x: 40, y: 36, w: 20, h: 28, label: "Play button" },
    code: [
      "src/modules/videos/components/video-player.tsx",
      "src/modules/videos/components/video-card.tsx",
    ],
  },

  // ----- Shop -----------------------------------------------------------------
  {
    group: "shop",
    title: "Product photo",
    where:
      "Product cards in Domino Market, the product page and the cart. The cover photo leads.",
    upload: { label: "Seller dashboard → Products → product → Photos" },
    size: [1500, 1500],
    min: [1128, 1128],
    fit: "crop",
    frames: [
      {
        label: "Product page",
        device: "desktop",
        ratio: "productLead",
        shown: 752,
      },
      {
        label: "Shop card",
        device: "desktop",
        ratio: "productCard",
        shown: [307, 384],
        zoom: 1.03,
      },
      {
        label: "Thumbnails and cart",
        device: "desktop",
        ratio: "productThumb",
        shown: 80,
      },
      {
        label: "Product page",
        device: "tablet",
        ratio: "productLead",
        shown: 709,
      },
      {
        label: "Shop card",
        device: "tablet",
        ratio: "productCard",
        shown: [224, 280],
      },
      {
        label: "Product page",
        device: "mobile",
        ratio: "productLead",
        shown: 354,
      },
      {
        label: "Shop card",
        device: "mobile",
        ratio: "productCard",
        shown: [170, 212],
      },
    ],
    crop: "Square on the product page and in the cart; cards in Domino Market trim the sides to 4:5. Keep the product in the middle.",
    code: [
      "src/modules/marketplace/components/product-card.tsx",
      "src/modules/marketplace/components/product-images.tsx",
    ],
  },
  {
    group: "shop",
    title: "Seller logo",
    where: "Round logo on the seller's storefront page.",
    upload: { label: "Seller dashboard → Shop → Logo" },
    size: [800, 800],
    min: [400, 400],
    fit: "crop",
    frames: [
      {
        label: "Storefront",
        device: "desktop",
        ratio: 1,
        shown: 192,
        shape: "circle",
      },
      {
        label: "Storefront",
        device: "tablet",
        ratio: 1,
        shown: 112,
        shape: "circle",
      },
      {
        label: "Storefront",
        device: "mobile",
        ratio: 1,
        shown: 112,
        shape: "circle",
      },
    ],
    crop: "Cropped to a small circle. Leave space around the logo so the circle doesn't cut it.",
    code: ["src/app/shop/sellers/[slug]/page.tsx"],
  },

  // ----- Music ----------------------------------------------------------------
  {
    group: "music",
    title: "Release artwork",
    where:
      "Release cards and pages in the music store, the charts and the mini player.",
    upload: { label: "Artist dashboard → My music → release → Artwork" },
    size: [3000, 3000],
    min: [1400, 1400],
    fit: "crop",
    frames: [
      {
        label: "Store feature",
        device: "desktop",
        ratio: "releaseCover",
        shown: 530,
      },
      {
        label: "Release page",
        device: "desktop",
        ratio: "releaseCover",
        shown: 466,
      },
      {
        label: "Release card",
        device: "desktop",
        ratio: "releaseCover",
        shown: 307,
      },
      {
        label: "Mini player",
        device: "desktop",
        ratio: 1,
        shown: 56,
        shape: "circle",
      },
      {
        label: "Release page",
        device: "tablet",
        ratio: "releaseCover",
        shown: 224,
      },
      {
        label: "Release card",
        device: "tablet",
        ratio: "releaseCover",
        shown: 224,
      },
      {
        label: "Release page",
        device: "mobile",
        ratio: "releaseCover",
        shown: 311,
      },
      {
        label: "Release card",
        device: "mobile",
        ratio: "releaseCover",
        shown: 170,
      },
    ],
    crop: "Square everywhere and never cropped; the mini player shows it as a spinning disc.",
    tips: [
      "3000 × 3000 is the size streaming stores ask for. Save as JPG (quality 85–90) to stay under 8 MB.",
    ],
    code: [
      "src/modules/music/components/release-card.tsx",
      "src/app/music/[artist]/[release]/page.tsx",
    ],
  },

  // ----- Peppino Gallery ----------------------------------------------------------
  {
    group: "art",
    title: "Peppino Gallery: artist portrait",
    where:
      "The arch-shaped portrait on artist cards, in exhibition line-ups and in the profile header; a small round face in the collaboration map.",
    upload: {
      label: "Admin → Peppino Gallery → Artists → artist → Images → Portrait",
      href: "/admin/art/artists",
    },
    size: [1200, 1600],
    min: [900, 1200],
    fit: "crop",
    frames: [
      {
        label: "Profile header (arch)",
        device: "desktop",
        ratio: "artArch",
        shown: [320, 427],
      },
      {
        label: "Artist card (arch)",
        device: "desktop",
        ratio: "artArch",
        shown: [323, 430],
        zoom: 1.03,
      },
      {
        label: "Collaboration map",
        device: "desktop",
        ratio: 1,
        shown: 56,
        shape: "circle",
      },
      {
        label: "Profile header (arch)",
        device: "tablet",
        ratio: "artArch",
        shown: [240, 320],
      },
      {
        label: "Artist card (arch)",
        device: "tablet",
        ratio: "artArch",
        shown: [327, 435],
        zoom: 1.03,
      },
      {
        label: "Profile header (arch)",
        device: "mobile",
        ratio: "artArch",
        shown: [208, 277],
      },
      {
        label: "Artist card (arch)",
        device: "mobile",
        ratio: "artArch",
        shown: [170, 226],
      },
    ],
    crop: "Shown in a 3:4 arch: the top corners are rounded away, so keep the top of the head below the upper fifth. It zooms in a little on hover. The collaboration map crops a small circle from the centre.",
    tips: [
      "A portrait with the artist at work (brush, studio, installation) says more than a headshot.",
    ],
    code: [
      "src/modules/art/components/artist-arch.tsx",
      "src/app/art-gallery/artists/[slug]/page.tsx",
      "src/modules/art/components/constellation.tsx",
    ],
  },
  {
    group: "art",
    title: "Peppino Gallery: artist cover",
    where:
      "The first picture under “In the studio and on site” on the artist's profile. Optional.",
    upload: {
      label: "Admin → Peppino Gallery → Artists → artist → Images → Cover",
      href: "/admin/art/artists",
    },
    size: [2400, 1600],
    min: [1600, 1067],
    fit: "full",
    anyRatio: true,
    frames: [
      {
        label: "Profile photos",
        device: "desktop",
        ratio: "natural",
        shown: [573, 430],
      },
      {
        label: "Profile photos",
        device: "tablet",
        ratio: "natural",
        shown: [307, 230],
      },
      {
        label: "Profile photos",
        device: "mobile",
        ratio: "natural",
        shown: [354, 265],
      },
    ],
    crop: "Shown whole at its own shape, next to the other photos, and full screen when opened.",
    tips: ["A studio, a mural wall or an installation in context works well."],
    code: ["src/app/art-gallery/artists/[slug]/page.tsx"],
  },
  {
    group: "art",
    title: "Peppino Gallery: exhibition cover",
    where:
      "The exhibition page header, exhibition cards on the Peppino Gallery pages and the exhibition's share preview.",
    upload: {
      label:
        "Admin → Peppino Gallery → Exhibitions → exhibition → Images → Cover",
      href: "/admin/art/exhibitions",
    },
    size: [2400, 1350],
    min: [1600, 900],
    fit: "crop",
    frames: [
      {
        label: "Exhibition header",
        device: "desktop",
        ratio: [1.33, 1.8],
        shown: [595, 400],
      },
      {
        label: "Feature card",
        device: "desktop",
        ratio: "artExhibitionFeature",
        shown: [863, 485],
      },
      {
        label: "Exhibition card",
        device: "desktop",
        ratio: "artExhibitionCard",
        shown: [418, 523],
      },
      {
        label: "Exhibition header",
        device: "tablet",
        ratio: 3,
        shown: [768, 256],
      },
      {
        label: "Feature card",
        device: "tablet",
        ratio: "artExhibitionFeature",
        shown: [709, 399],
      },
      {
        label: "Exhibition card",
        device: "tablet",
        ratio: "artExhibitionCard",
        shown: [345, 431],
      },
      {
        label: "Exhibition header",
        device: "mobile",
        ratio: 2.44,
        shown: [390, 160],
      },
      {
        label: "Exhibition card, if no phone cover",
        device: "mobile",
        ratio: "artExhibitionCard",
        shown: [354, 443],
        fallback: true,
      },
    ],
    crop: "The header crops it to a wide band on small screens, cards from 16:9 to an upright 4:5, always around the focus point. Keep the centre strong.",
    mobile: "art-exhibition-cover-mobile",
    code: [
      "src/app/art-gallery/exhibitions/[slug]/page.tsx",
      "src/modules/art/components/exhibition-card.tsx",
    ],
  },
  {
    group: "art",
    title: "Peppino Gallery: exhibition cover for phones",
    where:
      "Replaces the exhibition cover on cards on screens narrower than 640 px. Optional: without it phones crop the main cover.",
    upload: {
      label:
        "Admin → Peppino Gallery → Exhibitions → exhibition → Images → Phone cover",
      href: "/admin/art/exhibitions",
    },
    size: [1440, 1800],
    min: [1080, 1350],
    fit: "crop",
    frames: [
      {
        label: "Exhibition card",
        device: "mobile",
        ratio: "artExhibitionCard",
        shown: [354, 443],
        when: "belowSm",
      },
    ],
    crop: "Shown whole at 4:5.",
    fallbackFor: "art-exhibition-cover",
    code: ["src/modules/art/components/exhibition-card.tsx"],
  },
  {
    group: "art",
    title: "Peppino Gallery: exhibition photography",
    where:
      "Photos of an exhibition, sorted into curated sets (installations, close-ups, atmosphere, behind the scenes): the exhibition page, Gallery highlights and the full-screen viewer.",
    upload: {
      label: "Admin → Peppino Gallery → Exhibitions → exhibition → Images",
      href: "/admin/art/exhibitions",
    },
    size: [2400, 1600],
    min: [1600, 1067],
    fit: "full",
    anyRatio: true,
    frames: [
      {
        label: "Photo set",
        device: "desktop",
        ratio: "natural",
        shown: [607, 405],
      },
      {
        label: "Photo set",
        device: "tablet",
        ratio: "natural",
        shown: [325, 217],
      },
      {
        label: "Photo set",
        device: "mobile",
        ratio: "natural",
        shown: [354, 236],
      },
    ],
    crop: "Never cropped: each photo keeps its own shape in rows and in the viewer.",
    tips: [
      "Landscape and portrait can be mixed.",
      "Choose the set when you upload; you can move a photo to another set later.",
    ],
    code: ["src/modules/art/components/photo-collections.tsx"],
  },
  {
    group: "art",
    title: "Peppino Gallery: artwork image",
    where:
      "An artwork in collections, the artist's portfolio, the selected works on the gallery's front page, its own page and the full-screen viewer. Extra images show details and views.",
    upload: {
      label: "Admin → Peppino Gallery → Artworks → artwork → Images",
      href: "/admin/art/artworks",
    },
    size: [2400, 2400],
    min: [1600, 1600],
    fit: "full",
    anyRatio: true,
    frames: [
      {
        label: "Artwork page",
        device: "desktop",
        ratio: "natural",
        shown: 702,
      },
      { label: "Collection", device: "desktop", ratio: "natural", shown: 418 },
      { label: "Artwork page", device: "tablet", ratio: "natural", shown: 702 },
      { label: "Collection", device: "tablet", ratio: "natural", shown: 224 },
      { label: "Artwork page", device: "mobile", ratio: "natural", shown: 354 },
      { label: "Collection", device: "mobile", ratio: "natural", shown: 216 },
    ],
    crop: "Never cropped. The work is shown whole at its own shape everywhere, with its wall label beside or below it.",
    tips: [
      "Flat work: photograph straight on in even light and crop to the edge of the canvas.",
      "Installations and sculpture: a wide view with a person for scale, plus detail shots as extra images.",
      "Up to 2400 px on the long side is plenty; JPG at quality 85 stays well under the size limit.",
    ],
    code: [
      "src/modules/art/components/artwork-grid.tsx",
      "src/app/art-gallery/works/[slug]/page.tsx",
    ],
  },
  {
    group: "art",
    title: "Peppino Gallery: partner logo",
    where:
      "Partners, sponsors and supporters at the end of an exhibition page.",
    upload: {
      label: "Admin → Peppino Gallery → Exhibitions → exhibition → Partners",
      href: "/admin/art/exhibitions",
    },
    size: [800, 400],
    min: [400, 200],
    fit: "full",
    anyRatio: true,
    frames: [
      { label: "Partner row", device: "desktop", ratio: "natural", shown: 160 },
      { label: "Partner row", device: "tablet", ratio: "natural", shown: 140 },
      { label: "Partner row", device: "mobile", ratio: "natural", shown: 120 },
    ],
    crop: "Shown whole, up to 56 px tall, on the dark page background.",
    tips: [
      "Use a light or white version of the logo on a transparent PNG or WebP background.",
      "Trim empty space around the logo before uploading.",
    ],
    code: ["src/app/art-gallery/exhibitions/[slug]/page.tsx"],
  },

  // ----- News -----------------------------------------------------------------
  {
    group: "news",
    title: "News cover",
    where:
      "Top of a news article, the lead story on /news and news cards (also in Latest news sections on any page).",
    upload: {
      label: "Admin → News → post → Cover photo",
      href: "/admin/posts",
    },
    size: [2400, 1350],
    min: [1600, 900],
    fit: "crop",
    frames: [
      {
        label: "Article",
        device: "desktop",
        ratio: "newsArticle",
        shown: [1309, 561],
      },
      {
        label: "Lead story",
        device: "desktop",
        ratio: "newsLead",
        shown: [752, 502],
      },
      {
        label: "News card",
        device: "desktop",
        ratio: "newsCard",
        shown: [418, 279],
      },
      {
        label: "Article",
        device: "tablet",
        ratio: "newsArticle",
        shown: [709, 399],
      },
      {
        label: "News card",
        device: "tablet",
        ratio: "newsCard",
        shown: [345, 230],
      },
      {
        label: "Article",
        device: "mobile",
        ratio: "newsArticle",
        shown: [354, 199],
      },
      {
        label: "News card",
        device: "mobile",
        ratio: "newsCard",
        shown: [354, 236],
      },
    ],
    crop: "The article shows a wide 21:9 band on large screens and 16:9 below that; the lead story and cards trim the sides to 3:2. Keep the subject in the middle.",
    tips: [
      "Set the focus point in the media library so cards keep the subject in view.",
    ],
    code: [
      "src/modules/posts/components/post-card.tsx",
      "src/modules/posts/components/post-article.tsx",
    ],
  },

  // ----- Brand ----------------------------------------------------------------
  {
    group: "headers",
    title: "Brand logo",
    where:
      "Top left of the header on every page, instead of the site name. Shown at 36 px high on a dark background.",
    upload: {
      label: "Admin → Site settings → Brand → Logo",
      href: "/admin/settings",
    },
    size: [960, 288],
    min: [480, 144],
    fit: "full",
    anyRatio: true,
    frames: [
      { label: "Header", device: "desktop", ratio: "natural", shown: 160 },
      { label: "Header", device: "mobile", ratio: "natural", shown: 140 },
    ],
    crop: "Shown whole at its own shape, scaled to 36 px high. Never cropped.",
    tips: [
      "Use a PNG or WebP with a transparent background and light artwork: the header is dark.",
      "SVG isn't accepted (it can carry scripts); export a PNG at least 480 px wide.",
    ],
    code: ["src/components/site/site-header.tsx"],
  },
  {
    group: "shop",
    title: "Domino Market logo",
    where:
      "Beside the title at the top of Domino Market, on a dark background.",
    upload: {
      label: "Admin → Site settings → Brand → Domino Market logo",
      href: "/admin/settings",
    },
    size: [1240, 1300],
    min: [768, 806],
    fit: "full",
    anyRatio: true,
    frames: [
      {
        label: "Page opening",
        device: "desktop",
        ratio: "natural",
        shown: 224,
      },
      { label: "Page opening", device: "tablet", ratio: "natural", shown: 160 },
      { label: "Page opening", device: "mobile", ratio: "natural", shown: 88 },
    ],
    crop: "Shown whole at its own shape. Never cropped.",
    tips: [
      "Use a PNG or WebP with a transparent background and light artwork: the page is dark.",
      "Until you choose one, the built-in Domino logo shows.",
    ],
    code: ["src/modules/cms/components/page-frame.tsx"],
  },
  {
    group: "galleries",
    title: "Media logo",
    where:
      "Beside the title at the top of Photos and Videos, on a dark background.",
    upload: {
      label: "Admin → Site settings → Brand → Media logo",
      href: "/admin/settings",
    },
    size: [1150, 1190],
    min: [768, 795],
    fit: "full",
    anyRatio: true,
    frames: [
      {
        label: "Page opening",
        device: "desktop",
        ratio: "natural",
        shown: 224,
      },
      { label: "Page opening", device: "tablet", ratio: "natural", shown: 160 },
      { label: "Page opening", device: "mobile", ratio: "natural", shown: 88 },
    ],
    crop: "Shown whole at its own shape. Never cropped.",
    tips: [
      "Use a PNG or WebP with a transparent background and light artwork: the page is dark.",
      "Until you choose one, the built-in Pirouz logo shows.",
    ],
    code: ["src/modules/cms/components/page-frame.tsx"],
  },
  {
    group: "art",
    title: "Peppino Gallery logo",
    where:
      "Beside the title at the top of every Peppino Gallery page, on a dark background.",
    upload: {
      label: "Admin → Site settings → Brand → Peppino Gallery logo",
      href: "/admin/settings",
    },
    size: [1300, 1300],
    min: [768, 768],
    fit: "full",
    anyRatio: true,
    frames: [
      {
        label: "Page opening",
        device: "desktop",
        ratio: "natural",
        shown: 224,
      },
      { label: "Page opening", device: "tablet", ratio: "natural", shown: 160 },
      { label: "Page opening", device: "mobile", ratio: "natural", shown: 88 },
    ],
    crop: "Shown whole at its own shape. Never cropped.",
    tips: [
      "Use a PNG or WebP with a transparent background and light artwork: the page is dark.",
      "Until you choose one, the built-in Peppino logo shows.",
    ],
    code: ["src/modules/cms/components/page-frame.tsx"],
  },

  // ----- Sharing --------------------------------------------------------------
  {
    group: "sharing",
    title: "Share image",
    where:
      "The preview when a page link is shared in WhatsApp, Instagram, Facebook, LinkedIn, X or Slack. Not shown on the site itself. Artist, event, gallery, product and release pages use their own cover instead.",
    upload: {
      label:
        "Admin → Pages → Search and sharing → Share image (or Site settings → Default share image)",
      href: "/admin/pages",
    },
    size: [1200, 630],
    min: [600, 315],
    fit: "crop",
    frames: [
      {
        label: "Large link preview",
        device: "desktop",
        ratio: 1.91,
        shown: [500, 262],
      },
      { label: "X large card", device: "desktop", ratio: 2, shown: [500, 250] },
      {
        label: "Large link preview",
        device: "mobile",
        ratio: 1.91,
        shown: [320, 168],
      },
      {
        label: "Small square thumbnail",
        device: "mobile",
        ratio: 1,
        shown: 72,
      },
    ],
    crop: "Apps crop it a little differently; some chat apps show only a small square from the middle. Keep logos and words in the centre.",
    code: ["src/modules/cms/metadata.ts"],
  },
];

export const IMAGE_SPECS = Object.fromEntries(
  specs.map((spec, index) => [ids[index], { ...spec, id: ids[index] }]),
) as Record<ImageSpecId, ImageSpec>;

export const IMAGE_SPEC_LIST: ImageSpec[] = ids.map((id) => IMAGE_SPECS[id]);

export function isImageSpecId(value: unknown): value is ImageSpecId {
  return (
    typeof value === "string" && (ids as readonly string[]).includes(value)
  );
}

// ---------------------------------------------------------------------------
// Formats and limits (from the storage bucket)
// ---------------------------------------------------------------------------

const FORMAT_NAMES: Record<(typeof IMAGE_TYPES)[number], string> = {
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WebP",
  "image/avif": "AVIF",
};

export const FORMAT_LABEL = IMAGE_TYPES.map((type) => FORMAT_NAMES[type])
  .join(", ")
  .replace(/, ([^,]+)$/, " or $1");

export const MAX_SIZE_LABEL = formatBytes(MAX_IMAGE_BYTES);

export function formatBytes(bytes: number) {
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

const NAMED_RATIOS: [number, string][] = [
  [1, "1:1"],
  [4 / 5, "4:5"],
  [5 / 4, "5:4"],
  [2 / 3, "2:3"],
  [3 / 2, "3:2"],
  [3 / 4, "3:4"],
  [4 / 3, "4:3"],
  [9 / 16, "9:16"],
  [16 / 9, "16:9"],
  [21 / 9, "21:9"],
  [2, "2:1"],
  [5 / 2, "5:2"],
  [1.91, "1.91:1"],
];

/** "16:9" for 1920 × 1080; near-misses round to the nearest common ratio. */
export function ratioLabel(width: number, height: number) {
  const ratio = width / height;
  const named = NAMED_RATIOS.find(
    ([value]) => Math.abs(Math.log(ratio / value)) < 0.012,
  );
  if (named) return named[1];
  const divisor = gcd(Math.round(width), Math.round(height));
  const w = Math.round(width) / divisor;
  const h = Math.round(height) / divisor;
  return w <= 32 && h <= 32
    ? `${w}:${h}`
    : ratio >= 1
      ? `${ratio.toFixed(2)}:1`
      : `1:${(1 / ratio).toFixed(2)}`;
}

export const sizeLabel = ([w, h]: Size) => `${w} × ${h} px`;

/** Width ÷ height range of a frame, or null when it keeps the photo's shape. */
export function frameRatios(frame: Frame): [number, number] | null {
  const { ratio } = frame;
  if (ratio === "natural") return null;
  if (typeof ratio === "number") return [ratio, ratio];
  if (typeof ratio === "string") {
    const value = containerRatio(
      CONTAINERS[ratio],
      DEVICES[frame.device].width,
    );
    return [value, value];
  }
  return [ratio[0], ratio[1]];
}

/** Display ratio label for a frame, e.g. "21:9" or "1.6–2.4 : 1". */
export function frameRatioLabel(frame: Frame) {
  const range = frameRatios(frame);
  if (!range) return "Own shape";
  if (range[0] === range[1]) {
    return ratioLabel(range[0] * 1000, 1000);
  }
  return `${range[0]}–${range[1]} : 1`;
}

/** Size on screen as [width, height] when known. */
export function frameShown(frame: Frame): Size | null {
  if (frame.shown === undefined) return null;
  if (typeof frame.shown !== "number") return frame.shown;
  const range = frameRatios(frame);
  if (!range) return null;
  return [frame.shown, Math.round(frame.shown / range[0])];
}

/**
 * The part of a canvas (as fractions) that stays visible when it fills a
 * frame of another ratio, cropped around a focus point (0..1).
 */
export function cropWindow(
  canvasRatio: number,
  frameRatio: number,
  zoom = 1,
  focus: { x: number; y: number } = { x: 0.5, y: 0.5 },
): Box {
  let w = 1;
  let h = 1;
  if (frameRatio > canvasRatio) h = canvasRatio / frameRatio;
  else w = frameRatio / canvasRatio;
  w /= zoom;
  h /= zoom;
  const x = Math.min(Math.max(focus.x - w / 2, 0), 1 - w);
  const y = Math.min(Math.max(focus.y - h / 2, 0), 1 - h);
  return { x, y, w, h };
}

function intersect(a: Box, b: Box): Box {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  const right = Math.min(a.x + a.w, b.x + b.w);
  const bottom = Math.min(a.y + a.h, b.y + b.h);
  return { x, y, w: Math.max(0, right - x), h: Math.max(0, bottom - y) };
}

/** Frames that crop this upload (not hidden, not fallback-only). */
export function croppingFrames(spec: ImageSpec) {
  return spec.frames.filter(
    (frame) => !frame.hidden && !frame.fallback && frameRatios(frame),
  );
}

/**
 * Where the subject stays visible in every frame that shows this upload, in
 * fractions of the design canvas. Circles also lose their corners: the
 * guide draws those as a circle inside this box.
 */
export function safeArea(spec: ImageSpec): Box {
  const canvas = spec.size[0] / spec.size[1];
  let box: Box = { x: 0, y: 0, w: 1, h: 1 };
  if (spec.fit === "texture") return box;
  for (const frame of croppingFrames(spec)) {
    const [low, high] = frameRatios(frame)!;
    for (const ratio of new Set([low, high])) {
      box = intersect(box, cropWindow(canvas, ratio, frame.zoom ?? 1));
    }
  }
  return box;
}

export function isRound(spec: ImageSpec) {
  const frames = croppingFrames(spec);
  return frames.length > 0 && frames.every((frame) => frame.shape === "circle");
}

/** Frames for one device, visible ones first. */
export function framesFor(spec: ImageSpec, device: Device) {
  return spec.frames.filter((frame) => frame.device === device);
}

export type DeviceView = {
  device: Device;
  /** Uploads seen on this device: the main image and/or the phone image. */
  uploads: ImageSpec[];
  /** Frames on this device, tagged with the upload they show. */
  frames: (Frame & { from: ImageSpec })[];
  /** The placement doesn't appear on this device. */
  hidden: boolean;
};

/**
 * What each device shows for a placement, folding a separate phone upload
 * into its main spec: the main image's fallback frames only count when
 * there is no phone spec.
 */
export function deviceViews(spec: ImageSpec): DeviceView[] {
  const main = spec.fallbackFor ? IMAGE_SPECS[spec.fallbackFor] : spec;
  const phone = main.mobile ? IMAGE_SPECS[main.mobile] : null;
  return (Object.keys(DEVICES) as Device[]).map((device) => {
    const frames = [
      ...framesFor(main, device)
        .filter((frame) => !(phone && frame.fallback))
        .map((frame) => ({ ...frame, from: main })),
      ...(phone ? framesFor(phone, device) : []).map((frame) => ({
        ...frame,
        from: phone!,
      })),
    ];
    const visible = frames.filter((frame) => !frame.hidden);
    const uploads = [...new Set(visible.map((frame) => frame.from))];
    return { device, uploads, frames, hidden: !visible.length };
  });
}

/** Plain-text brief for a designer, e.g. pasted into a chat or ticket. */
export function specBrief(spec: ImageSpec) {
  const phone = spec.mobile ? IMAGE_SPECS[spec.mobile] : null;
  const safe = safeArea(spec);
  const lines = [
    `${spec.title} (DopeBooking)`,
    `Where: ${spec.where}`,
    `Design at: ${sizeLabel(spec.size)} (${spec.anyRatio ? "any shape" : ratioLabel(...spec.size)}), at least ${sizeLabel(spec.min)}`,
    phone
      ? `Phones: separate image at ${sizeLabel(phone.size)} (${ratioLabel(...phone.size)}), at least ${sizeLabel(phone.min)}`
      : null,
    `Files: ${FORMAT_LABEL}, up to ${MAX_SIZE_LABEL}${spec.heavy ? `; aim for under ${formatBytes(spec.heavy)}` : ""}`,
    spec.fit === "texture"
      ? null
      : isRound(spec)
        ? "Safe area: keep the subject inside the central circle."
        : safe.w > 0.98 && safe.h > 0.98
          ? "Safe area: the whole image is visible."
          : `Safe area: keep faces, logos and words inside the central ${Math.round(safe.w * 100)}% of the width and ${Math.round(safe.h * 100)}% of the height.`,
    spec.text
      ? `Text on top: ${spec.text.label.toLowerCase()} cover part of the image.`
      : null,
    `Cropping: ${spec.crop}`,
  ];
  return lines.filter(Boolean).join("\n");
}
