# Phase 2: visual check

26 December 2026, branch `phase-2-redesign`, production build, Google Chrome. Screenshots were taken after fonts and pictures had loaded, with reduced motion.

## Comparison sheets

| Sheet                                                                  | Shows                                     |
| ---------------------------------------------------------------------- | ----------------------------------------- |
| [Desktop, all pages](phase-2/comparison-desktop-1440x900.jpg)          | 15 pages, first screen at 1440 × 900      |
| [Phone, all pages](phase-2/comparison-mobile-390x844.jpg)              | 15 pages, first screen at 390 × 844       |
| [Desktop, before and after](phase-2/before-after-desktop-1440x900.jpg) | The same pages in pairs                   |
| [Phone, before and after](phase-2/before-after-mobile-390x844.jpg)     | The same pages in pairs                   |
| [Long pages, before and after](phase-2/before-after)                   | 15 pages from the top down, at both sizes |

## Measurements at 1440 × 900

Pixels from the top of the window. The header is 69 px high on every page, and every title except Home is 72 px, starting 66 px from the left and 133 px from the top.

| Page            | Hero ends, before | Hero ends | Controls at | Content at, before | Content at |
| --------------- | ----------------- | --------- | ----------- | ------------------ | ---------- |
| Home            | 875               | 772       |             | 1103               | 936        |
| Artists         | 546               | 406       | 426         | 710                | 486        |
| Events          | 546               | 406       |             | 710                | 511        |
| Music           | 546               | 406       |             |                    | 479        |
| Photos          | 622               | 454       | 406 (tabs)  | 770                | 488        |
| Videos          | 622               | 454       | 406 (tabs)  |                    | 664        |
| Domino Market   | 629               | 406       | 426         | 837                | 486        |
| Peppino Gallery | 960               | 522       | 474 (tabs)  | 2092               | 556        |
| Exhibitions     | 610               | 454       | 406 (tabs)  |                    | 732        |
| Peppino artists | 610               | 454       | 474         | 690                | 534        |
| Collaborate     | 616               | 454       | 406 (tabs)  | 893                | 692        |
| Services        | 908               | 513       | 465 (tabs)  | 1021               | 557        |
| About           | 664               | 406       |             | 1648               | 489        |
| News            | 546               | 406       | 426         | 690                | 486        |
| Sell with us    | 546               | 406       |             | 774                | 567        |

Against the targets of the brief:

- **Hero ends at 350 to 450 px:** met, or within 4 px, on 12 of 14 inner pages. Peppino Gallery (522) and Services (513) are taller because they carry a statement, buttons and tabs.
- **Controls at 380 to 500 px:** met on every page that has them.
- **Content from 450 to 600 px:** met on 11 of 14. Videos and Exhibitions first explain that nothing is published yet, and Collaborate first introduces its list.
- **First product row visible:** yes, all of it at 1440 × 900 except the names.
- **Emblems:** 224 px, from 320 to 396 px before.

On phones the title is 38 px on every page, at 89 px from the top. Openings of the inner pages end between 255 and 594 px (before: 299 to 1197).

## Review rounds

1. **First full version.** All pages compared side by side. Fixed: the headline touching the mandala on Home, double gaps between sections, split sections that ended on different lines, single words left on a last line, Demo labels in three different corners.
2. **Second pass.** Detail pages, empty pages and forms. Fixed: photo and video pages rebuilt on the shared opening, "More of this" rows on events and products, facts split into styles and place, photo mosaics that left holes, a header 13 px too wide at 320 px.
3. **Tablet pass.** 768 and 1024 px. Fixed: Home's text ran over the mandala, portraits left half the row empty, the result count sat alone on a line. Profile covers, which the first version had dropped, are back. The three pictures in the new Home block now carry their AI illustration label.

## Checks

| Check                                                                                                     | Result                        |
| --------------------------------------------------------------------------------------------------------- | ----------------------------- |
| 66 pages at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px: overflow, cut-off text, header, one H1 | 594 checks, no issue          |
| Broken pictures, missing alt texts, console errors                                                        | None on 40 pages at two sizes |
| Menus, phone menu, viewer, filters, back button, 200% zoom, skip link, reduced motion                     | 34 checks, all pass           |
| Accessibility (axe, WCAG 2.2 A and AA) on 23 pages, desktop and phone                                     | No serious or critical issue  |
| Accessibility with best-practice rules on 16 pages, most of them detail pages, desktop and phone          | No finding                    |

## Not checked

- Safari and Firefox, real phones, and a screen reader. All checks ran in Chrome.
- Admin and dashboard screens after signing in. They share the tokens, type-check and build, but nobody has clicked through them.
- Pages with real videos, releases and exhibitions, because none are published.
