# Design system

One product for bookings, music, art, a shop and festival services. The look: a deep lagoon night, bold rounded headlines, one saffron action colour, and one signature figure, the mandala. Everything else stays quiet so photos and artwork carry the colour.

Values live in [`src/styles/tokens.css`](../src/styles/tokens.css). [`src/app/globals.css`](../src/app/globals.css) turns them into Tailwind classes. Change a value there, never in a component.

## Colour

| Token                              | Value                         | Class                | Use                                               |
| ---------------------------------- | ----------------------------- | -------------------- | ------------------------------------------------- |
| `--bg`                             | `#06171a`                     | `bg-bg`              | Page                                              |
| `--surface-1`                      | `#0b2326`                     | `bg-surface-1`       | Bands, panels                                     |
| `--surface-2`                      | `#123134`                     | `bg-surface-2`       | Hover, picture placeholders                       |
| `--line`                           | `#1d3b3b`                     | `border-line`        | Dividers, decorative only                         |
| `--line-strong`                    | `#4e706a`                     | `border-line-strong` | Form fields, secondary buttons (3.4:1)            |
| `--text`                           | `#eef6f1`                     | `text-text`          | Text (16.3:1)                                     |
| `--text-muted`                     | `#9db8b1`                     | `text-muted`         | Supporting text (8.7:1)                           |
| `--accent`                         | `#ffb13b`                     | `bg-accent`          | Main action, open tab, focus ring, dates (10.1:1) |
| `--uv`                             | `#b39bff`                     | `text-uv`            | Sample ("Demo") content only (7.9:1)              |
| `--danger` `--warning` `--success` | `#ff7a70` `#ffd27a` `#5be3a1` | `text-danger`…       | Messages, always with words                       |

One saffron button per view. If two things are saffron, one of them is wrong.

## Type

Tilt Warp for headlines (`font-display`), Onest for everything else, Instrument Serif (`font-serif-art`) for artwork titles in Peppino Gallery only.

| Class          | 390 px | 1440 px | Use                           |
| -------------- | ------ | ------- | ----------------------------- |
| `text-home`    | 44     | 92      | Home headline only            |
| `text-title`   | 38     | 72      | The H1 of every other page    |
| `text-section` | 28     | 44      | H2                            |
| `text-sub`     | 22     | 29      | H3                            |
| `text-card`    | 18     | 22      | Names on cards                |
| `text-lead`    | 17     | 19      | Introductions                 |
| `text-body`    | 17     | 17      | Reading text                  |
| `text-meta`    | 15     | 15      | Dates, places, prices, menus  |
| `text-label`   | 13     | 13      | Captions, badges, field hints |

Sizes are in `rem`, so browser zoom works. Reading text stays under about 65 characters a line (`max-w-[56ch]` to `max-w-[65ch]`). Headlines use `text-balance`; paragraphs avoid a lone last word by default. Write in sentence case. No all-caps labels, no small label above a heading, no "→" on links.

## Space and grid

- `page-grid`: 4 columns on phones, 8 from 768 px, 12 from 1024 px. Content is at most 88rem (1408 px) wide including the gutters, 18 to 56 px each side.
- `Container` sets the edges. A photo in a page opening is the only thing that leaves them, on the right.
- `py-section` (48 to 88 px) between sections, `mb-block` (24 to 40 px) between a heading and its content, `gap-group` (24 to 32 px) between related blocks, `gap-gap` (14 to 32 px) between cards.
- Split sections share one line: left side 4 columns, right side columns 6 to 12.

`PageSection` handles the rhythm: two plain sections share one gap, and two raised bands never touch.

## Shapes

| Shape                          | Means                           |
| ------------------------------ | ------------------------------- |
| Pill                           | A button. Nothing else.         |
| Square-cornered chip           | A filter                        |
| Bar on the hero's bottom line  | Tabs to sister pages            |
| Circle                         | Mandala, musicians, event dates |
| Arch                           | Visual artists                  |
| 8 px corners (`rounded-media`) | Photos and products             |
| No corners, own proportions    | Artworks                        |

Cards have no box or border. The picture and the text under it are the card.

## Page openings

Every page opens with one of four components. Each keeps the title at the same point.

| Component    | For                                               |
| ------------ | ------------------------------------------------- |
| `HomeHero`   | Home. Headline and the large mandala.             |
| `PageHero`   | Section pages. An `emblem` or a `photo` at right. |
| `DetailHero` | One artist, exhibition, gallery or shop           |
| `PageTitle`  | Cart, orders, forms, legal pages                  |

```tsx
<PageHero
  title="Domino Market"
  body="Merch, art and music from DopeBooking artists."
  emblem={logo}
  tabs={{ label: "Domino Market", items }}
/>
```

At 1440 × 900 the title starts 66 px from the left and 133 px from the top. The opening ends at about 406 px, or 454 px with tabs. Emblems are 224 px on desktops, 160 px on tablets and 88 px on phones, where they sit beside the text. Below 1024 px a photo becomes a band under the title.

CMS pages get this through `HeroSection` in [`sections.tsx`](../src/modules/cms/components/sections.tsx). Logos, tabs and the choice between photo and mandala per page are in [`page-frame.tsx`](../src/modules/cms/components/page-frame.tsx).

## Building blocks

| Need                       | Use                                                                           |
| -------------------------- | ----------------------------------------------------------------------------- |
| Section with heading       | `PageSection`, `SectionHeader`                                                |
| Nothing to show yet        | `EmptyState`: say what will be here and offer one way on                      |
| Button or link-button      | `Button`, `ButtonLink` (`primary`, `secondary`, `ghost`, `text`; 36/44/52 px) |
| Filters                    | `FilterBar` with `FilterGroup` and `FilterChip`                               |
| Tabs between pages         | `tabs` on `PageHero`                                                          |
| Facts (date, place, price) | `FactList`, `Meta`                                                            |
| Photo rows that never crop | `JustifiedGallery`, `PhotoGrid`                                               |
| Full-screen viewer         | `Lightbox`                                                                    |
| Work samples               | `PortfolioProject` (Portfolio section, Projects layout)                       |
| Icon                       | `Icon`, always next to words or inside a labelled control                     |
| Form field, message        | `Field`, `FormStatus`                                                         |
| Loading                    | `ListSkeleton`, `DetailSkeleton`, `FormSkeleton`                              |
| Mandala                    | `Mandala` (static), `Kaleidoscope` (Home)                                     |

Content cards: `ArtistCard`, `ArtistArch`, `EventFeature`, `EventRow`, `ProductCard`, `GalleryCard`, `VideoCard`, `PostCard`, `ReleaseCard`, `ExhibitionGrid`, `ArtHang`.

**Few items.** A list of one is a feature with text beside it, two are large and side by side, three or more use the grid. Never repeat an item or invent one to fill a row.

**Filters** are links, so a filtered list has its own address and the back button restores it.

**Picture shapes** are in `CONTAINERS` in [`image-specs.ts`](../src/modules/media/image-specs.ts). The admin size guide reads the same list, so a new shape needs an entry there. Artwork and festival photos are never cropped on their own pages.

## Motion

| Token                  | Time   | For                                         |
| ---------------------- | ------ | ------------------------------------------- |
| `--duration-micro`     | 160 ms | Hover, press, focus                         |
| `--duration-ui`        | 240 ms | Menus, viewer                               |
| `--duration-image`     | 480 ms | Photo zoom of 3% while a card is pointed at |
| `--duration-signature` | 900 ms | The Home mandala, once                      |

No scroll-in effects. With reduced motion everything appears at once.

## Accessibility

Target: WCAG 2.2 AA. One H1 per page, a visible saffron focus ring, controls at least 36 px high (44 px for filters on touch screens), state never by colour alone, no sideways scrolling from 320 px, usable at 200% zoom. Decorative figures are hidden from screen readers. "Demo" and "AI illustration" labels stay visible.

`e2e/a11y.spec.ts` checks accessibility on 23 pages. `e2e/design.spec.ts` fails when a page moves its title or scrolls sideways.

## Breakpoints

| From    | What changes                                                         |
| ------- | -------------------------------------------------------------------- |
| 320 px  | One column; products and visual artists two side by side             |
| 640 px  | Larger covers, more air                                              |
| 768 px  | 8 columns, pictures beside text                                      |
| 1024 px | 12 columns, hero photo and emblem at right, sticky booking panel     |
| 1280 px | The menu opens out in the header; below that it's a full-screen menu |

## Adding a page

1. **Editable page:** add it to `PAGES` and `DEFAULT_PAGES` in `src/modules/cms/pages.ts` and render it with `PageSections`. Its opening, sections and admin editor come with that.
2. **Fixed page:** start with `PageHero`, `DetailHero` or `PageTitle`, then `PageSection` blocks.
3. Add its logo, tabs or photo setting to `page-frame.tsx` if it belongs to a section.
4. Write its empty state and use a skeleton for loading.
5. Add the path to `e2e/design.spec.ts` and `e2e/a11y.spec.ts`.
6. Look at it at 390, 768 and 1440 px next to a sister page.
