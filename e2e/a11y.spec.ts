import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Automated WCAG 2.2 AA checks on key public pages. Fails on serious or
// critical issues; manual testing (keyboard, screen reader) still matters.
const PAGES = [
  "/",
  "/about",
  "/artists",
  "/events",
  "/gallery",
  "/videos",
  "/services",
  "/services/production",
  "/services/promotion",
  "/shop",
  "/music",
  "/sell",
  "/art-gallery",
  "/art-gallery/exhibitions",
  "/art-gallery/artists",
  "/art-gallery/collaborate",
  "/news",
  "/cart",
  "/login",
  "/signup",
  "/legal/privacy",
  "/legal/imprint",
  "/legal/music-license",
];

for (const path of PAGES) {
  test(`no serious accessibility issues on ${path}`, async ({ page }) => {
    // Check the settled page: entrance and scroll-in animations start nearly
    // transparent, and text measured mid-fade fails contrast by accident.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const serious = results.violations.filter((violation) =>
      ["serious", "critical"].includes(violation.impact ?? ""),
    );
    expect(
      serious.map((violation) => ({
        id: violation.id,
        help: violation.help,
        targets: violation.nodes
          .slice(0, 3)
          .map((node) => node.target.join(" ")),
      })),
    ).toEqual([]);
  });
}
