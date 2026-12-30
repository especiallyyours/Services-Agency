import { expect, test } from "@playwright/test";

test("Signature Arc follows service deep links and contact navigation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const loader = page.locator("#signature");
  async function checkLoader() {
    await expect(loader).toBeVisible();
    await expect(loader).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveClass(/intro-wait/);
  }
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await checkLoader();
  const service = await page
    .locator("#mega .tiles a")
    .first()
    .getAttribute("href");
  await page.goto(service!, { waitUntil: "domcontentloaded" });
  await checkLoader();
  await expect(page.locator(":target")).toHaveCount(1);
  await page.locator(".sx-cta").first().click();
  await checkLoader();
  await expect(page).toHaveURL(/\/contact\/?$/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(loader).toHaveCount(0);
});
