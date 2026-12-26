// The catering page's portfolio: which pictures it uses and its text.
//
//   node --env-file=.env.local scripts/content/catering-portfolio.mjs upload <folder>
//   node --env-file=.env.local scripts/content/catering-portfolio.mjs publish [--write]
//   node --env-file=.env.local scripts/content/catering-portfolio.mjs restore [--write]
//
// "upload" adds the pictures to the media library (no page shows them yet).
// "publish" puts them on /services/catering, and "restore" brings back the
// page as it was. Both only show what they would do without --write, and stop
// if someone has edited the page in the meantime. Nothing is ever deleted.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { createClient } from "@supabase/supabase-js";

const [command, folder] = process.argv.slice(2);
const write = process.argv.includes("--write");
const record = new URL(
  "../../docs/catering-portfolio/manifest.json",
  import.meta.url,
);
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { persistSession: false } },
);
const must = async (query, what) => {
  const { data, error } = await query;
  if (error) throw new Error(`${what}: ${error.message}`);
  return data;
};
const load = () =>
  existsSync(record)
    ? JSON.parse(readFileSync(record, "utf8"))
    : { images: {}, before: null, after: null };
const save = (value) =>
  writeFileSync(record, `${JSON.stringify(value, null, 2)}\n`);
const readPage = async () =>
  (
    await must(
      db.from("site_pages").select("draft, published").eq("key", "catering"),
      "page",
    )
  )[0];

// name: [width, height, focus x, focus y, description]
const PICTURES = {
  "noosh-logo": [800, 801, 50, 50, "Noosh Persian Catering logo"],
  "noosh-stand-dusk": [
    1280,
    888,
    55,
    56,
    "Noosh Persian Kitchen at dusk: a canvas tent with coloured bulbs, a menu board and a blue banner on the counter",
  ],
  "noosh-tent-daylight": [
    1280,
    960,
    55,
    55,
    "The Noosh tent on a festival meadow, with benches, carpets, green, white and red tassels and the food counter on the right",
  ],
  "noosh-stand-night": [
    1025,
    508,
    50,
    60,
    "The Noosh counter at night with candles and a painted mandala behind it",
  ],
  "noosh-tent-night": [
    820,
    502,
    50,
    50,
    "Benches and a carpet under the Noosh tent at night, lit by coloured bulbs",
  ],
  "noosh-rice-bowl": [
    469,
    306,
    50,
    55,
    "Rice bowl with fried onions, pomegranate seeds and parsley",
  ],
  "noosh-bowl-tomato-rice": [
    362,
    358,
    50,
    55,
    "Bowl of tomato rice with mushrooms, chopped salad, mint and lemon",
  ],
  "noosh-bowl-white-rice": [
    382,
    362,
    50,
    55,
    "Bowl of white rice with chopped salad, mint and lemon",
  ],
  "wanderers-tent-dusk": [
    1290,
    941,
    50,
    55,
    "The Wanderers' round red and yellow tent at sunset, lit purple inside, with lanterns on the grass",
  ],
  "wanderers-tent-guests": [
    1290,
    950,
    50,
    62,
    "Guests sitting on carpets in front of The Wanderers' tent at sunset",
  ],
  "wanderers-chai-counter": [
    842,
    455,
    50,
    45,
    "The chai counter inside the tent, with a chalkboard menu and a fire bowl in front",
  ],
  "wanderers-night-artwork": [
    1199,
    1312,
    50,
    60,
    "Artwork: The Wanderers' tent at night under an ornamental sky with moons, an eye and two dragons",
  ],
};

if (command === "upload") {
  const state = load();
  for (const [name, [width, height, x, y, alt]] of Object.entries(PICTURES)) {
    if (state.images[name]) continue;
    const file = readFileSync(join(folder, `${name}.webp`));
    const path = `library/site/catering-${name}.webp`;
    await must(
      db.storage.from("public-media").upload(path, file, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      }),
      path,
    );
    const [row] = await must(
      db
        .from("media_assets")
        .insert({
          type: "image",
          library: "site",
          storage_bucket: "public-media",
          storage_path: path,
          alt_text: alt,
          width,
          height,
          focal_x: x,
          focal_y: y,
          mime_type: "image/webp",
          size_bytes: file.length,
          original_name: `${name}.webp`,
          is_demo: false,
        })
        .select("id"),
      name,
    );
    state.images[name] = row.id;
    save(state);
    console.log("added", name, row.id);
  }
}

/** The page with the portfolio, made from the page as it is now. */
function withPortfolio(page, images) {
  const next = structuredClone(page);
  const at = (id) => next.sections.find((section) => section.id === id);
  at("hero").content.image = images["noosh-stand-dusk"];
  const offer = at("offer");
  offer.content.layout = "rows";
  for (const item of offer.content.items) {
    // Text rows: the pictures now belong to the projects below, and the
    // form's button is in the page opening.
    item.image = "";
    item.href = "";
  }
  const project = (name, role, body, image, photos, logo = "") => ({
    name,
    role,
    body,
    href: "",
    image: images[image],
    logo: logo && images[logo],
    photos: photos.map((photo) => images[photo]),
  });
  next.sections.splice(next.sections.indexOf(offer) + 1, 0, {
    id: "kitchens",
    type: "portfolio",
    visible: true,
    content: {
      heading: "Our festival kitchens",
      body: "",
      layout: "projects",
      items: [
        project(
          "Noosh Persian Kitchen",
          "Vegan Persian food",
          "Rice bowls, homemade sauces and saffron tea, served from an open canvas tent with carpets and benches where guests sit down to eat.",
          "noosh-tent-daylight",
          [
            "noosh-stand-night",
            "noosh-rice-bowl",
            "noosh-bowl-tomato-rice",
            "noosh-bowl-white-rice",
            "noosh-tent-night",
          ],
          "noosh-logo",
        ),
        project(
          "The Wanderers",
          "Chai tent and Persian food",
          "A round circus tent with its own chai counter: chai, coffee, smoothies, fruit bowls, toast and cake. Guests sit on the carpets and around the fire bowl.",
          "wanderers-tent-dusk",
          [
            "wanderers-chai-counter",
            "wanderers-tent-guests",
            "wanderers-night-artwork",
          ],
        ),
      ],
    },
  });
  // The single "Photos" picture under the form shows the same tent. Hidden,
  // not removed: Admin, Pages, Festival catering brings it back.
  const photos = at("f554f4942d");
  if (photos) photos.visible = false;
  return next;
}

if (command === "publish") {
  const state = load();
  const now = await readPage();
  const base = state.before ?? now.published;
  if (state.before && !isDeepStrictEqual(now.published, state.before)) {
    throw new Error("The page was edited since the backup. Look at it first.");
  }
  if (!isDeepStrictEqual(now.draft, now.published)) {
    throw new Error("The page has an unpublished draft. Look at it first.");
  }
  state.before = base;
  state.after = withPortfolio(base, state.images);
  save(state);
  if (write) {
    const at = new Date().toISOString();
    await must(
      db
        .from("site_pages")
        .update({
          draft: state.after,
          published: state.after,
          draft_updated_at: at,
          published_at: at,
        })
        .eq("key", "catering"),
      "publish",
    );
  }
  console.log(write ? "published" : "ready (nothing written to the site)");
}

if (command === "restore") {
  const { before, after } = load();
  const now = await readPage();
  if (!isDeepStrictEqual(now.published, after)) {
    throw new Error("The page was edited since. Restore it in Admin instead.");
  }
  if (write) {
    await must(
      db
        .from("site_pages")
        .update({ draft: before, published: before })
        .eq("key", "catering"),
      "restore",
    );
  }
  console.log(write ? "restored" : "would restore the earlier page");
}
