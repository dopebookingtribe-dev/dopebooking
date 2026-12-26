# Phase 2: implementation report

26 December 2026, branch `phase-2-redesign`. **Live since 26 December 2026**, merged into `main` as `fd9097d`. The version before the redesign is `023dde5`.

Related: [design system](DESIGN_SYSTEM.md), [audit of the old design](PHASE_2_UI_UX_AUDIT.md), [visual check with pictures](PHASE_2_VISUAL_QA.md).

## What visitors get

| Area                                  | Now                                                                                                                                            |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| All pages                             | One opening with the title at one fixed point. Titles are 72 px instead of 123, openings 340 to 450 px high instead of 480 to 900              |
| Home                                  | The mandala is complete. After artists and events, a new block leads to Music, Peppino Gallery and Media                                       |
| Menu                                  | Seven items instead of eight, on one line. The open section is marked. Works with the keyboard. News and About moved under Media and Services  |
| Artists                               | One artist shows as a feature with portrait, short text and booking button                                                                     |
| Booking                               | Set length, travel and availability stay in view beside the profile, with the request button. The form shows who is being booked               |
| Events                                | Two events side by side, past ones as a compact list, more events under each event                                                             |
| Media                                 | One logo and tabs for photos and videos. Photos keep their proportions and open in a viewer with keys and swiping                              |
| Domino Market                         | First products at 486 px instead of 837. Filters have their own address and survive the back button. Product pages lead on to related products |
| Peppino Gallery                       | Named in its title, with tabs on every page. The artworks hang uncropped right below the opening                                               |
| Services                              | Photo beside the text instead of behind it. Photos also show on phones                                                                         |
| Music                                 | Says that no release is on sale yet and leads to the artists' profiles                                                                         |
| News, About                           | Editorial openings with a photo, a lead story, matching article cards                                                                          |
| Forms, orders, legal, sign-in, errors | The same type, spacing, fields and messages                                                                                                    |

## How it's built

- **Tokens:** `src/styles/tokens.css`, mapped to classes in `src/app/globals.css`.
- **Openings:** `HomeHero`, `PageHero`, `DetailHero`, `PageTitle`.
- **Shared parts:** sections, filters, tabs, facts, icons, photo rows, viewer, empty and loading states in `src/components/ui`.
- **Admin:** the image guide was rewritten from the measured frames of the new layouts. Labels of the page openings say what they look like now.
- **Size:** 184 files, 6,744 lines added and 5,270 removed, of which these documents and pictures are part. No package added.

## What stayed the same

Every address, all content, prices, stock, artists, artworks and uploads. Booking, availability, commission, payment, notification and permission rules. Search settings, legal texts, Demo and AI illustration labels. No table was changed and nothing was written to the database.

No picture was generated and no Hashtpa credit used.

## Tests

| Check                                     | Result                                          |
| ----------------------------------------- | ----------------------------------------------- |
| Production build, types, lint, formatting | Pass                                            |
| Unit tests                                | 274 pass (19 new)                               |
| Browser tests, desktop and phone          | 138 pass, 2 skipped (7 of the 138 are new)      |
| Layout and interaction checks             | See [visual check](PHASE_2_VISUAL_QA.md#checks) |

## Page weight

Old and new version built and served on the same computer, first visit, empty cache. KB transferred, phone / desktop.

| Page            | Before      | After       |
| --------------- | ----------- | ----------- |
| Home            | 1165 / 1242 | 1025 / 1120 |
| Artists         | 677 / 767   | 645 / 713   |
| Domino Market   | 913 / 695   | 562 / 633   |
| Peppino Gallery | 1300 / 1470 | 1344 / 1580 |
| Services        | 446 / 670   | 540 / 583   |
| News            | 795 / 1012  | 644 / 794   |

Peppino Gallery is a little heavier because the artworks are larger, and Services on phones because its photos now show there. JavaScript stayed at about 227 KB on phones. With a slowed-down phone connection and processor, the main content appeared after 628 to 644 ms, against 624 to 700 ms before, so there is no real difference in speed. Nothing shifts while loading. These are laboratory numbers, not measurements from visitors.

## Good to know

- **Saved Home page.** The new block on Home comes from the code. Once someone saves Home in Admin with the new version, the saved page contains that block, and the old version can't read it. Going back to the old version after that would show Home's default text until the saved page is restored.
- **"Darken the photo"** is gone from the page editor, because no text sits on photos any more. Saved values are kept.
- **Phone photo** of a page opening is now a wide band (1500 × 600 px) instead of an upright picture. No page uses one yet.
- **"Page opening with a photo"** and its "wide shots" version look the same now. Both remain so saved pages keep working.

## Unresolved

1. Admin and dashboard need a look by someone who is signed in.
2. No test in Safari, Firefox, on real phones or with a screen reader.
3. Music, Videos and Exhibitions stay nearly empty until there is something to publish.
4. Company details are still missing in the imprint, privacy policy and terms.
5. Elvan's booking panel says "Canada,Vancouver" without a space. That's saved content, so it was left alone.

## Undoing it

The redesign is one branch on top of `023dde5`. Before merging, leaving the branch unmerged is enough. After merging, `git revert` the merge or choose the earlier deployment in Vercel. No data needs to be restored, except as noted above for a saved Home page.
