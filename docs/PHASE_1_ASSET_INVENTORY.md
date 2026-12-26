# Phase 1: asset inventory

Every picture made with AI for Phase 1 (26 December 2026). 83 were generated in Hashtpa, 71 approved. They fill 88 files in Supabase storage, bucket `public-media`. Nothing depends on a Hashtpa address.

- **Credit:** all carry the credit "AI illustration". The site shows that text instead of "Photo: …" (`src/lib/photo-credit.ts`), and the footer note says some pictures are AI illustrations.
- **Origin:** the `original_name` of each record is `hashtpa-<job>-<file>`, so an AI picture can always be told from a real photo.
- **Replacing one:** Admin → Media to upload, then pick the new picture in the page, article, event, gallery or product.
- **Retouched:** small stray lettering was blurred on `event-poster-wheat-pasting`, `artist-liaison-backstage` and `editing-festival-photos-on-site`.

## Page and article pictures (47)

Folder `library/site/`. "Used on" gives the page and section.

| File                                     | Hashtpa job | Size      | Weight | Used on                                                                              | Alt text                                                                                                                     |
| ---------------------------------------- | ----------- | --------- | ------ | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `psytrance-festival-stage-night.webp`    | #7993       | 2400×1350 | 625 KB | home: hero                                                                           | Crowd in front of a carved, painted festival stage in a forest clearing at dusk, with string art stretched between the trees |
| `dancefloor-dust-morning-light.webp`     | #7988       | 2200×1650 | 405 KB | home: dancefloor                                                                     | Dancers on a dusty forest dancefloor in low morning light                                                                    |
| `dj-hands-mixer-closeup.webp`            | #7990       | 1600×1600 | 217 KB | home: dancefloor                                                                     | Hands on a DJ mixer and player at an outdoor stage                                                                           |
| `festival-guest-laughing.webp`           | #7994       | 1600×1600 | 89 KB  | home: dancefloor                                                                     | Woman with a headband laughing with friends at a festival in the afternoon                                                   |
| `uv-string-art-between-pines.webp`       | #7995       | 1600×1600 | 347 KB | home: dancefloor                                                                     | Fluorescent string art stretched between pine trunks at night, seen from below                                               |
| `forest-dancefloor-laser-night.webp`     | #7996       | 2400×1350 | 164 KB | home: dancefloor                                                                     | Dancers among tall trees at night, lit by a single green laser through mist                                                  |
| `bare-feet-dancing-dust.webp`            | #7997       | 1600×1600 | 204 KB | home: dancefloor                                                                     | Two pairs of bare feet dancing in dry dust                                                                                   |
| `chill-out-dome-dawn.webp`               | #7998       | 2400×1350 | 219 KB | home: dancefloor<br>article picture: what-a-festival-photographer-is-there-for       | Guests resting on rugs and cushions in a bamboo chill-out dome at dawn                                                       |
| `event-poster-wheat-pasting.webp`        | #7999       | 1600×1200 | 143 KB | home: services<br>services: services                                                 | Two people pasting abstract posters on a brick wall in the evening                                                           |
| `festival-kitchen-serving-bowl.webp`     | #8000       | 1600×1200 | 88 KB  | home: services<br>services: services                                                 | A cook hands a warm bowl of food across a festival stall counter                                                             |
| `festival-videographer-gimbal.webp`      | #8001       | 1600×1200 | 76 KB  | home: services<br>services: services                                                 | Videographer filming a festival crowd from the side of the stage at golden hour                                              |
| `artist-liaison-backstage.webp`          | #8002       | 1600×1600 | 137 KB | home: agency                                                                         | An artist and their contact person walking to the stage behind the scenes at night                                           |
| `crew-raising-festival-canopy.webp`      | #8003       | 1600×1600 | 301 KB | about: hero<br>article picture: from-sketch-to-stage-how-festival-decor-gets-built   | Festival crew pulling ropes to raise a large fabric canopy in morning mist                                                   |
| `dj-booth-view-of-crowd.webp`            | #8004       | 1600×1600 | 106 KB | about: story                                                                         | View over a DJ's shoulder to a festival crowd in red light                                                                   |
| `festival-site-at-dusk.webp`             | #8005       | 2400×1350 | 349 KB | services: hero                                                                       | Festival site in a valley at dusk with a stage, food stalls and tents                                                        |
| `screen-printing-festival-poster.webp`   | #8007       | 1600×1600 | 172 KB | promotion: hero                                                                      | Hands lifting a screen-printing frame from a fresh teal and yellow geometric print                                           |
| `festival-food-stalls-night.webp`        | #8008       | 1600×1200 | 152 KB | catering: offer<br>article picture: how-festivals-keep-a-community-going             | Guests queuing and eating at wooden food stalls in a forest at night                                                         |
| `vegan-festival-menu.webp`               | #8009       | 1600×1600 | 355 KB | catering: menus                                                                      | Plant-based dishes on a wooden table: aubergine with tahini, saffron rice, tomato salad, lentils and flatbread               |
| `festival-photographer-sunrise.webp`     | #8023       | 1600×1600 | 132 KB | production: hero                                                                     | Photographer kneeling on a dusty dancefloor with a telephoto lens at sunrise                                                 |
| `dancer-golden-hour-forest.webp`         | #8024       | 1600×2000 | 156 KB | production: work                                                                     | Dancer with long dreadlocks in the middle of a forest dancefloor at golden hour                                              |
| `editing-festival-photos-on-site.webp`   | #8025       | 1600×2000 | 150 KB | production: work                                                                     | Two photographers choosing pictures on a laptop in a wooden cabin beside the festival                                        |
| `filming-festival-sunrise.webp`          | #8013       | 1600×2000 | 115 KB | production: work                                                                     | Cinematographer filming a small stage in a misty valley at sunrise                                                           |
| `live-synthesizer-hands.webp`            | #8014       | 1600×2000 | 156 KB | production: frames                                                                   | Hands patching cables on a modular synthesizer during a live set                                                             |
| `open-air-dancefloor-from-above.webp`    | #8015       | 2400×1350 | 436 KB | videos: hero<br>production: frames                                                   | Open-air dancefloor from above in the early morning, with long shadows and a star-shaped canopy                              |
| `fire-performer-night.webp`              | #8016       | 1600×2000 | 208 KB | production: frames                                                                   | Seated fire performer drawing two circles of flame in front of an audience                                                   |
| `decor-artist-hanging-string-art.webp`   | #8017       | 1600×2000 | 455 KB | production: frames<br>article picture: what-underground-electronic-music-is-built-on | Decor artist on a ladder tying string art between pine trees while a colleague holds the ladder                              |
| `festival-front-row-night.webp`          | #8018       | 2400×1350 | 106 KB | gallery: hero<br>production: frames                                                  | Front row at a night stage: friends of different ages dancing with eyes closed                                               |
| `lake-camp-morning-mist.webp`            | #8019       | 1600×2000 | 192 KB | production: frames                                                                   | Person wrapped in a blanket on a lakeside jetty at dawn, next to canvas tents                                                |
| `coloured-audio-cables.webp`             | #8064       | 1400×1400 | 237 KB | artists: hero                                                                        | Coiled audio cables in yellow, orange, turquoise and violet                                                                  |
| `patchwork-festival-canopy.webp`         | #8021       | 1400×1400 | 302 KB | events: hero                                                                         | Sun shining through a patchwork canopy of dyed cloth, seen from below                                                        |
| `handmade-festival-jewellery.webp`       | #8022       | 1400×1400 | 286 KB | sell: hero                                                                           | Handmade necklaces, belts and earrings laid out on an indigo cloth                                                           |
| `coloured-vinyl-records.webp`            | #8050       | 1400×1400 | 85 KB  | music: hero                                                                          | Coloured vinyl records fanned out in front of a turntable                                                                    |
| `painted-stage-panels.webp`              | #8051       | 1400×1400 | 232 KB | news: hero                                                                           | Layered wooden stage panels painted in orange, turquoise and violet                                                          |
| `psytrance-crowd-stage-haze.webp`        | #7987       | 2400×1350 | 621 KB | article cover: what-underground-electronic-music-is-built-on                         | Psytrance crowd dancing in dust and evening light in front of a handmade stage                                               |
| `festival-visual-artist-projection.webp` | #8052       | 2400×1350 | 156 KB | article cover: how-psychedelic-art-and-sound-work-together                           | Visual artist at a control desk while patterns are projected onto a festival stage                                           |
| `festival-stage-scale-model.webp`        | #8043       | 2400×1350 | 167 KB | article cover: from-sketch-to-stage-how-festival-decor-gets-built                    | Two set builders adjusting a wooden scale model of a festival stage in a workshop                                            |
| `independent-label-packing-records.webp` | #8044       | 2400×1350 | 141 KB | article cover: releasing-electronic-music-independently                              | Person sliding a green vinyl record into its sleeve at a home desk                                                           |
| `dj-arriving-at-station.webp`            | #8065       | 2400×1350 | 175 KB | article cover: what-a-booking-agency-does                                            | Travelling DJ met by a contact person on a small railway platform at dusk                                                    |
| `artist-press-photo-session.webp`        | #8046       | 2400×1350 | 153 KB | article cover: how-to-prepare-an-electronic-press-kit                                | Photographer taking press pictures of a musician who faces a window                                                          |
| `festival-photo-selection-prints.webp`   | #8047       | 2400×1350 | 236 KB | article cover: what-a-festival-photographer-is-there-for                             | Hands arranging small festival prints in rows on a dark table                                                                |
| `volunteers-after-the-festival.webp`     | #8066       | 2400×1350 | 270 KB | article cover: how-festivals-keep-a-community-going                                  | Volunteers sharing coffee while clearing a meadow the morning after a festival                                               |
| `blacklight-art-exhibition-tent.webp`    | #8059       | 1600×1600 | 214 KB | art-gallery: about                                                                   | Visitors in front of glowing blacklight paintings in an exhibition tent                                                      |
| `festival-group-exhibition.webp`         | #8060       | 1800×1200 | 227 KB | art-collaborate: offer                                                               | Group exhibition in a white marquee with abstract canvases on timber walls                                                   |
| `light-sculptures-forest-path.webp`      | #8061       | 1800×1200 | 251 KB | art-collaborate: offer                                                               | Glowing paper and willow sculptures along a forest path at night                                                             |
| `live-painting-at-festival.webp`         | #8062       | 1800×1200 | 138 KB | art-collaborate: offer                                                               | Painter in overalls working on a large canvas beside a festival lawn                                                         |
| `string-art-workshop-festival.webp`      | #8069       | 1800×1200 | 177 KB | art-collaborate: offer                                                               | People learning string art around a table under a canvas sail                                                                |
| `string-art-threads-macro.webp`          | #8035       | 2100×1400 | 168 KB | shop: hero<br>article picture: how-psychedelic-art-and-sound-work-together           | Fluorescent threads wound around nails, glowing under ultraviolet light                                                      |

## Pictures on sample records (26)

The events, galleries and products are still marked as demo. Admin → Demo content removes them together with these pictures.

| File                                 | Hashtpa job | Size      | Weight | Used on                                          | Alt text                                                                                |
| ------------------------------------ | ----------- | --------- | ------ | ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `lakeside-dome-stage-dusk.webp`      | #8040       | 2400×1350 | 276 KB | events: lumen-valley-open-air (1)                | Glowing geodesic dome stage beside a lake in a wooded valley at dusk                    |
| `beach-stage-sunset.webp`            | #8041       | 2400×1350 | 310 KB | events: tidewater-gathering (1)                  | Dancers in front of a driftwood stage on a beach at sunset                              |
| `forest-stage-night-sky.webp`        | #8027       | 2300×1294 | 230 KB | events: orbit-forest-festival-2026 (1)           | Timber rib stage with orange and turquoise sails glowing under a starry sky             |
| `moth-moon-club-night.webp`          | #8042       | 2400×1350 | 131 KB | events: moth-and-moon-night (1)                  | Club night in an old hall with a moon lantern above the crowd and a moth backdrop       |
| `mountain-dancefloor-afternoon.webp` | #8026       | 2400×1350 | 424 KB | galleries: orbit-forest-festival-2026-photos (1) | Dancers in a mountain clearing in front of a timber stage in late afternoon             |
| `timber-stage-by-night.webp`         | #8027       | 2300×1533 | 245 KB | galleries: orbit-forest-festival-2026-photos (2) | Timber stage lit in amber and turquoise among tall pines at night                       |
| `mountain-camp-sunrise.webp`         | #8028       | 2400×1350 | 307 KB | galleries: orbit-forest-festival-2026-photos (3) | Tents on a mountain meadow at sunrise with fog in the valley                            |
| `glass-and-branch-mobiles.webp`      | #8029       | 2300×1533 | 315 KB | galleries: orbit-forest-festival-2026-photos (4) | Handmade mobiles of branches, green glass and seed pods hanging from a pine             |
| `cold-night-forest-crowd.webp`       | #8030       | 2400×1350 | 191 KB | galleries: orbit-forest-festival-2026-photos (5) | Crowd in warm clothes facing the stage on a cold night in the forest                    |
| `friends-sharing-watermelon.webp`    | #8031       | 2300×1533 | 352 KB | galleries: orbit-forest-festival-2026-photos (6) | Friends sharing watermelon and music in the shade at midday                             |
| `forest-sound-healing-morning.webp`  | #8032       | 2000×1500 | 451 KB | galleries: orbit-forest-festival-2026-photos (7) | Sound healing session with a gong in a pine clearing in the morning                     |
| `lantern-chill-out-evening.webp`     | #8033       | 2400×1350 | 247 KB | galleries: orbit-forest-festival-2026-photos (8) | Musician playing for a seated audience under a lantern-lit canopy at dusk               |
| `blacklight-mandala-hall.webp`       | #8034       | 2300×1533 | 380 KB | galleries: blacklight-decor (1)                  | Large round string-art mandala glowing under ultraviolet light in an empty hall         |
| `string-art-nails-detail.webp`       | #8035       | 2300×1533 | 189 KB | galleries: blacklight-decor (2)                  | Fluorescent threads wound around nails on a wooden board                                |
| `installing-uv-string-art.webp`      | #8036       | 2300×1533 | 249 KB | galleries: blacklight-decor (3)                  | Two decor artists threading fluorescent cord through a triangular frame                 |
| `uv-string-tunnel.webp`              | #8037       | 1600×2000 | 460 KB | galleries: blacklight-decor (4)                  | Visitor walking through a twisting tunnel of fluorescent string                         |
| `dancers-under-uv-canopy.webp`       | #8038       | 2300×1533 | 190 KB | galleries: blacklight-decor (5)                  | Dancers under a canopy of glowing string art                                            |
| `string-art-cube-birch-forest.webp`  | #8039       | 1600×2000 | 464 KB | galleries: blacklight-decor (6)                  | Glowing string-art cube between birch trees at night with a person beside it            |
| `string-art-tee-front.webp`          | #8053       | 1600×2000 | 547 KB | products: string-art-tee (1)                     | Black T-shirt with a round string-art print in orange, violet and blue                  |
| `string-art-tee-blacklight.webp`     | #8067       | 1600×2000 | 305 KB | products: string-art-tee (2)                     | The string-art T-shirt worn under blacklight, the print glowing                         |
| `blacklight-star-print.webp`         | #8054       | 1600×2000 | 448 KB | products: blacklight-star-print (1)              | Unframed black art print with a twelve-pointed string-art star, hung from two clips     |
| `blacklight-star-print-detail.webp`  | #8068       | 1600×2000 | 461 KB | products: blacklight-star-print (2)              | Close view of the fluorescent ink lines on the star print                               |
| `uv-mandala-tapestry.webp`           | #8055       | 1600×2000 | 490 KB | products: uv-mandala-tapestry (1)                | Indigo tapestry with a colourful mandala hanging from a bamboo pole                     |
| `sunrise-session-cover.webp`         | #8056       | 1600×1600 | 300 KB | products: sunrise-session-sample-pack (1)        | Cover artwork: an orange sun of fine lines rising over teal waves                       |
| `string-art-sticker-set.webp`        | #8057       | 1600×2000 | 788 KB | products: string-art-sticker-set (1)             | Six string-art stickers on dark slate: circle, star, hexagon, spiral, triangle and moth |
| `night-shift-tee.webp`               | #8058       | 1600×2000 | 217 KB | products: night-shift-tee (1)                    | Aubergine T-shirt with two crescent moons in string-art lines, on a wooden hanger       |

## Share images (15)

1200×630 JPEG, shown when a page is shared on social media or in messages. Cut from the approved pictures.

| File                        | Cut from job | Weight | Used on                                                          |
| --------------------------- | ------------ | ------ | ---------------------------------------------------------------- |
| `share-home.jpg`            | #7993        | 151 KB | home: share image                                                |
| `share-about.jpg`           | #8003        | 137 KB | about: share image                                               |
| `share-services.jpg`        | #8005        | 99 KB  | services: share image                                            |
| `share-promotion.jpg`       | #7999        | 96 KB  | promotion: share image                                           |
| `share-catering-stalls.jpg` | #8008        | 99 KB  | in the library, not placed: the catering page is the owner's own |
| `share-production.jpg`      | #8023        | 67 KB  | production: share image                                          |
| `share-artists.jpg`         | #8004        | 69 KB  | artists: share image                                             |
| `share-events.jpg`          | #8026        | 133 KB | events: share image                                              |
| `share-news.jpg`            | #8043        | 90 KB  | news: share image                                                |
| `share-music.jpg`           | #8050        | 71 KB  | music: share image                                               |
| `share-sell.jpg`            | #8022        | 168 KB | sell: share image                                                |
| `share-shop.jpg`            | #8022        | 164 KB | shop: share image                                                |
| `share-photos.jpg`          | #8018        | 55 KB  | gallery: share image                                             |
| `share-videos.jpg`          | #8001        | 64 KB  | videos: share image                                              |
| `share-collaborate.jpg`     | #8061        | 122 KB | art-collaborate: share image                                     |

## Generated and not used

| Job          | Subject                     | Reason                                             |
| ------------ | --------------------------- | -------------------------------------------------- |
| #7989        | Dancefloor, GPT Image 2.6   | Model test, overprocessed look                     |
| #7991        | DJ hands, Seedream 5.5      | Model test, faint false lettering                  |
| #7992        | Seedream 5 Lite             | Model test only                                    |
| #8006        | Services header, phone crop | The CMS has no field for a separate phone picture  |
| #8010        | Production header           | Black circular vignette, replaced by #8023         |
| #8011, #8012 | Portfolio                   | Off the visual direction, replaced by #8024, #8025 |
| #8020, #8049 | Artists header              | False lettering on equipment, replaced by #8064    |
| #8045        | DJ travel                   | Real car badge, replaced by #8065                  |
| #8048        | Volunteers                  | Lettering on shirts, replaced by #8066             |
| #8063        | Workshop                    | Studio-class look, replaced by #8069               |
