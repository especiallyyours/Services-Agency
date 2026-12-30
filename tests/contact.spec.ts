import { test, expect } from "@playwright/test";

test("no phone numbers are shown", async ({ page }) => {
  for (const path of ["/", "/contact"]) {
    await page.goto(path);
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    expect(await page.content()).not.toContain("2932");
  }
});

test("Talk to us opens the contact page", async ({ page }) => {
  await page.goto("/");
  await page.locator("#siteHeader .gold").click();
  await expect(page).toHaveURL(/\/contact\/?$/);
  await expect(page.locator("#contact-title")).toBeVisible();
});

test("contact page keeps the shared header and footer working", async ({ page }, info) => {
  const errors: string[] = [];
  // A skipped fade between pages is harmless; the browser reports it as an error when busy.
  page.on("pageerror", (e) => {
    if (!e.message.startsWith("Transition was aborted")) errors.push(e.message);
  });
  await page.goto("/contact");
  await expect(page.locator("#siteHeader")).toBeVisible();
  await expect(page.locator("#business footer")).toBeAttached();
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBeTruthy();

  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByLabel("Full name")).toBeFocused();
  await expect(page.locator(".fallback")).toBeHidden();
  await page.getByLabel("Full name").fill("Test Person");
  await page.getByLabel("Work email").fill("test@example.com");
  await page.getByLabel("How can we help?").fill("A test message");
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.locator(".fallback")).toBeVisible();

  if (info.project.name === "phone") await page.locator("#siteHeader .menu").click();
  await page
    .locator(info.project.name === "phone" ? "#mobileNav" : "footer")
    .getByText("Testimonials", { exact: true })
    .click();
  await expect(page).toHaveURL(/\/#testimonials$/);
  await expect(page.locator("#testimonials h2")).toBeInViewport();
  expect(errors).toEqual([]);
});
