import { expect, test } from "@playwright/test";

// The rules of docs/DESIGN_SYSTEM.md that a stray style can break.

const PAGES = [
  "/artists",
  "/events",
  "/gallery",
  "/videos",
  "/shop",
  "/music",
  "/news",
  "/about",
  "/services",
  "/sell",
  "/art-gallery",
  "/art-gallery/exhibitions",
  "/art-gallery/artists",
  "/art-gallery/collaborate",
];

test("every page opening starts its title at the same point", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const seen: Record<string, string> = {};
  for (const path of PAGES) {
    await page.goto(path);
    const title = page.getByRole("heading", { level: 1 });
    await expect(title).toHaveCount(1);
    const { x, y } = (await title.boundingBox())!;
    const size = await title.evaluate((el) => getComputedStyle(el).fontSize);
    seen[path] = `${Math.round(x)}, ${Math.round(y)}, ${size}`;
  }
  expect([...new Set(Object.values(seen))], JSON.stringify(seen)).toHaveLength(
    1,
  );
});

test("no page scrolls sideways, down to 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ["/", ...PAGES, "/cart", "/login", "/legal/privacy"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const extra = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(extra, path).toBe(0);
  }
});

test("the main menu works with the keyboard", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones use the full-screen menu.");
  await page.goto("/about");
  const nav = page.getByRole("navigation", { name: "Main" });
  const toggle = nav.getByRole("button", { name: "Media menu" });
  // The button answers once the page's script has loaded.
  await expect(async () => {
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true", {
      timeout: 250,
    });
  }).toPass();
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: /^Photos/ })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
});
