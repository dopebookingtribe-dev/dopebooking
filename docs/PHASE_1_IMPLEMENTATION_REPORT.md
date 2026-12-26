# Phase 1: implementation report

26 December 2026. Content completion and image production for the whole site, without redesign. Details: [content audit](PHASE_1_CONTENT_AUDIT.md), [asset inventory](PHASE_1_ASSET_INVENTORY.md), [Phase 2 notes](PHASE_2_REDESIGN_NOTES.md).

## The 20 points

| #   | Item                      | Result                                                                                                                                            |
| --- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Pages inspected           | 59 before, 66 after (8 new articles)                                                                                                              |
| 2   | Sections inspected        | 88                                                                                                                                                |
| 3   | Placeholders found        | 57 demo pictures, plus 20 empty picture fields (7 on pages, 13 share images)                                                                      |
| 4   | Images generated          | 83                                                                                                                                                |
| 5   | Images approved and used  | 71                                                                                                                                                |
| 6   | Images optimised          | 88 files: 73 WebP, 15 JPEG, 21.5 MB from 383 MB                                                                                                   |
| 7   | Descriptions written      | 8 articles with summaries and search texts, 88 alt texts, 2 gallery descriptions, the News introduction, the AI picture notes, 6 empty-page texts |
| 8   | Content records completed | 114: 74 added, 40 updated                                                                                                                         |
| 9   | Genuine files preserved   | All 30, with every artist, artwork, event, product and price record                                                                               |
| 10  | Hashtpa models            | Seedream 5.5 (68), Nano Banana 3 (13), GPT Image 2.6 and Seedream 5 Lite (1 test each)                                                            |
| 11  | Credits used              | 775 tokens                                                                                                                                        |
| 12  | Files modified            | 24 changed, 5 code files and these documents added                                                                                                |
| 13  | Database changes          | See below                                                                                                                                         |
| 14  | CMS integration           | 16 pages, 8 articles, 4 events, 2 galleries, 6 products, all through existing fields                                                              |
| 15  | Technical issues resolved | See below                                                                                                                                         |
| 16  | Widths verified           | 375, 390, 430, 768, 1024, 1440, 1920 px on every page: 462 checks                                                                                 |
| 17  | Build and tests           | Build, types and lint pass. 255 unit tests and 131 browser tests pass, 1 skipped                                                                  |
| 18  | Remaining blockers        | See below                                                                                                                                         |
| 19  | Preserved as uncertain    | Draft event "ljolj"                                                                                                                               |
| 20  | Phase 2 recommendations   | See the Phase 2 notes                                                                                                                             |

## Database changes

Content only. No table, permission or setting changed, and nothing was deleted.

- `media_assets`: 62 library pictures added, 26 sample-record pictures repointed to new files.
- `site_pages`: 12 pages updated. Music, News, Peppino Gallery and Collaborate have a saved row for the first time.
- `posts`: 8 articles, published under "DopeBooking".
- `galleries`: photographer and description on the 2 sample galleries.

24 other content tables are identical to the backup taken before the work.

## Undoing it

[`phase-1/manifest.json`](phase-1/manifest.json) holds the value before and after every change. The first command only lists what it would do:

```bash
node --env-file=.env.local scripts/content/phase-1-rollback.mjs
```

```bash
node --env-file=.env.local scripts/content/phase-1-rollback.mjs --write
```

Records edited in Admin after Phase 1 are left alone, articles go back to draft, and no file is deleted. Published pages update after the cache expires or on the next deployment.

## Technical issues resolved

- Sample products could be put in the cart and reach checkout. Both now refuse them, with tests.
- Sample events, galleries and products are hidden from search engines and carry no structured data.
- Past sample events and sample gallery pages had no Demo label.
- The sitemap listed sample records and lacked News, About and the service pages.
- The round page headers could stay empty with the old, larger pictures.
- The seven-picture mosaic on Home had a hole at the end.
- AI pictures are credited as "AI illustration", never as "Photo".
- "← Shop" now says "← Domino Market". News has two new categories, Guides and Culture.

## Remaining blockers

1. **Legal pages.** Imprint, Privacy and Terms are public with unfilled fields such as `[COMPANY NAME]` and are marked as drafts. The company details have to come from the owner, and a lawyer should review them.
2. **Admin editing check.** The new content uses the same records and checks as Admin, but opening and saving it there needs the owner's sign-in and hasn't been tested.
3. **Real material** for videos, music, exhibitions, events and products.

The catering page has no share image of its own. One is ready in the media library (`share-catering-stalls.jpg`).

## Before and after

| Page            | Desktop                                                      | Phone                                                      |
| --------------- | ------------------------------------------------------------ | ---------------------------------------------------------- |
| Home            | [1440](phase-1/screenshots/home-1440.jpg)                    | [390](phase-1/screenshots/home-390.jpg)                    |
| Services        | [1440](phase-1/screenshots/services-1440.jpg)                | [390](phase-1/screenshots/services-390.jpg)                |
| Photo and video | [1440](phase-1/screenshots/services-production-1440.jpg)     | [390](phase-1/screenshots/services-production-390.jpg)     |
| News            | [1440](phase-1/screenshots/news-1440.jpg)                    | [390](phase-1/screenshots/news-390.jpg)                    |
| Sample gallery  | [1440](phase-1/screenshots/gallery-1440.jpg)                 | [390](phase-1/screenshots/gallery-390.jpg)                 |
| Domino Market   | [1440](phase-1/screenshots/shop-1440.jpg)                    | [390](phase-1/screenshots/shop-390.jpg)                    |
| Collaborate     | [1440](phase-1/screenshots/art-gallery-collaborate-1440.jpg) | [390](phase-1/screenshots/art-gallery-collaborate-390.jpg) |
