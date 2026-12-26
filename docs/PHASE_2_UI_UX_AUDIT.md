# Phase 2: UI/UX audit

The site as it was before the redesign (commit `023dde5`), 26 December 2026. 66 public pages were captured at 1440 and 390 px, and 15 of them measured. Pictures of the old and new site side by side: [desktop](phase-2/before-after-desktop-1440x900.jpg), [phone](phase-2/before-after-mobile-390x844.jpg).

## What the measurements showed

Pixels from the top of the window, except where noted.

| Page            | Title size | Title at | Hero ends | Controls at | Content at | Emblem  |
| --------------- | ---------- | -------- | --------- | ----------- | ---------- | ------- |
| Home            | 123        | 232      | 875       |             | 1103       | full    |
| Artists         | 123        | 209      | 546       | 610         | 710        | 320     |
| Events          | 123        | 223      | 546       |             | 710        | 320     |
| Music           | 123        | 209      | 546       |             |            | 320     |
| Photos          | 123        | 261      | 622       | 686         | 770        | 384×396 |
| Videos          | 123        | 261      | 622       | 686         |            | 384×396 |
| Domino Market   | 123        | 208      | 629       | 693         | 837        | 384×403 |
| Peppino Gallery | 79         | 393      | 960       |             | 2092       | 176     |
| Exhibitions     | 123        | 241      | 610       | 690         |            | 384     |
| Peppino artists | 123        | 241      | 610       |             | 690        | 384     |
| Collaborate     | 123        | 145      | 616       |             | 893        | 384     |
| Services        | 123        | 225      | 908       |             | 1021       | full    |
| About           | 123        | 161      | 664       |             | 1648       | 347     |
| News            | 123        | 209      | 546       | 610         | 690        | 320     |
| Sell with us    | 123        | 223      | 546       |             | 774        | 320     |

- The title sat at 10 different heights, from 145 to 393 px, so it jumped on nearly every click.
- Openings ended anywhere between 546 and 960 px. On Services and Peppino Gallery they filled the whole window.
- In Domino Market the first products started at 837 px of 900.
- On phones, openings ended between 299 and 1197 px.

## Structural problems

| Area      | Finding                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------- |
| Heroes    | Five unrelated kinds: full-screen photo, round photo, mandala, large logo, wall of artworks                         |
| Signature | The mandala drew half its wedges, so it looked like a broken fan on Home, Artists, Events, Music, News and Sell     |
| Titles    | One size for every page, as large as a home headline. "Domino Market" and "About DopeBooking" broke onto two lines  |
| Filters   | Tabs to other pages and filters on the same page looked the same. Peppino Gallery used a third style                |
| Menu      | Eight entries plus cart, account and booking. Names wrapped onto two lines at 1280 px. The open page was not marked |
| Few items | Grids made for many items showed one artist or two events with empty space beside them                              |
| Empty     | Music, Videos and Exhibitions ended in a small bordered box or a line of text                                       |
| Cards     | Every list had its own card, border, corner radius and order of facts                                               |
| Services  | Photos of the services were hidden on phones                                                                        |
| Home      | Music, Peppino Gallery and Media were missing                                                                       |
| Spacing   | Two sections in a row added up both their gaps                                                                      |
| Viewer    | Artworks and festival photos each had their own full-screen viewer                                                  |

## What worked and was kept

Colours, Tilt Warp and Onest, the official logos, artwork shown uncropped, round musicians and arched visual artists, the Demo and AI illustration labels, all content, and every address.

## Decisions

1. One frame for all page openings, with the title at one fixed point.
2. One bold thing: the mandala, drawn completely. Home gets it large, section pages small.
3. Section logos stay, at 224 px instead of 384 px.
4. Each shape has one meaning (pill, chip, tab bar, circle, arch). See the [design system](DESIGN_SYSTEM.md#shapes).
5. Lists choose their layout by how many items there are.
6. Empty pages say what's coming and show something real that exists today.
