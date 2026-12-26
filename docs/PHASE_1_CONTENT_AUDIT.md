# Phase 1: content audit

Checked 26 December 2026 against the live site and its database. This is what was found before any change, how it was classed, and what happened to it.

## How content was classed

| Class | Meaning                                                                                | Treatment                                |
| ----- | -------------------------------------------------------------------------------------- | ---------------------------------------- |
| A     | Genuine: made or uploaded by the owner                                                 | Not touched                              |
| B     | Confirmed placeholder: carries the demo flag, or a demo file path from the seed script | Picture replaced, record kept            |
| C     | Missing: an empty field or section                                                     | Filled where no business fact was needed |
| D     | Origin uncertain                                                                       | Not touched, listed below                |

Evidence used: the `is_demo` flag, upload dates, storage paths (`demo-*`), the seed scripts in `scripts/demo/`, and the defaults in `src/modules/cms/pages.ts`.

## A: genuine, preserved

- Artist **Elvan**: profile, 4 links, 4 photos.
- Visual artists **Martin Hartmann** and **Sina Irannejad**: profiles, links, photos, and 8 artworks by Martin Hartmann.
- 30 media files in total, including the logos for Domino Market, Media and Peppino Gallery.
- **Catering page**: the Noosh header, crew catering, artist hospitality and Photos pictures. Only its two remaining placeholders were replaced (guest food stalls, menus). Its text and share image were left alone.
- All page titles, descriptions, prices, links and booking settings.

## B: confirmed placeholders

57 drawn demo pictures: 26 on sample events, galleries and products, 31 in the media library and used across pages.

| Where                                                        | Placeholders                                                                | Now                             |
| ------------------------------------------------------------ | --------------------------------------------------------------------------- | ------------------------------- |
| Home                                                         | header, 7 dancefloor pictures, 3 service tiles, agency picture, share image | Replaced                        |
| About, Services, Event promotion, Photo and video            | 17 pictures                                                                 | Replaced                        |
| Catering                                                     | 2 pictures                                                                  | Replaced                        |
| Artists, Events, Photos, Videos, Domino Market, Sell with us | 6 header pictures                                                           | Replaced                        |
| 4 sample events                                              | 4 covers                                                                    | Replaced, still marked Demo     |
| 2 sample galleries                                           | 14 pictures, "Demo artwork" as photographer                                 | Replaced, described as samples  |
| 6 sample products                                            | 8 pictures                                                                  | Replaced, no longer purchasable |

The old demo files and records are still in storage, so everything can be rolled back.

## C: missing

| Gap                                                                                  | Now                                |
| ------------------------------------------------------------------------------------ | ---------------------------------- |
| News had no articles                                                                 | 8 articles, about 5,000 words      |
| Music and News had no header picture                                                 | Added                              |
| Peppino Gallery intro and the four "What we can bring" rows had no picture           | Added                              |
| 13 pages had no share image                                                          | Added                              |
| Empty Videos, Music, News, gallery and shop pages said "in the edit" or "on its way" | Say plainly what will appear there |
| Sitemap lacked News, About and the service pages, and listed sample records          | Corrected                          |

Not filled, because it needs real material: videos and aftermovies, music releases, art exhibitions, real events, real products, legal and contact details.

## D: uncertain, preserved

- Draft event **"ljolj"** (30 October 2026). It looks like a test but was made by hand in Admin. It isn't public.
