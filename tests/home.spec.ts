import { test, expect } from "@playwright/test";
test("responsive hero, services, work options and stories", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const mobile = info.project.name === "phone";
  await expect(page.locator(".tile")).toHaveCount(7);
  await expect(
    page.locator(mobile ? "#phoneGrid button" : "#flow .service"),
  ).toHaveCount(6);
  await expect(page.locator(mobile ? "#phoneHero" : "#eco")).toBeVisible();
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBeTruthy();
  await page.getByRole("button", { name: "Explore services" }).click();
  await expect(page.locator("#services h2")).toBeInViewport();
  await expect(page.locator(".stack-card")).toHaveCount(4);
  await expect(page.locator("#stories>div")).toHaveCount(5);
  for (const button of await page.locator(".t-btn").all()) {
    await button.evaluate((e: HTMLElement) => e.click());
    await expect(page.locator("#sheet")).toHaveClass(/open/);
    expect(await page.locator("#shScope li").count()).toBeGreaterThan(0);
    await page.keyboard.press("Escape");
    await expect(page.locator("#sheet")).not.toHaveClass(/open/);
  }
  if (mobile) await page.locator("header .menu").click();
  await page
    .locator(mobile ? "dialog" : "nav")
    .getByText("Ways to work", { exact: true })
    .click();
  await expect(page.locator("#projects h2")).toBeInViewport();
  expect(errors).toEqual([]);
});

test("browse service categories", async ({page}, info) => {
  await page.goto("/");
  if (info.project.name === "phone") {
    await page.locator(".menu").click();
    await expect(page.locator("dialog h2 img")).toHaveAttribute("alt", "Rulas Informatics");
    await page.locator(".browse").click();
    await page.locator("dialog .parents > button").nth(1).click();
    await expect(page.locator("dialog .children:visible")).toContainText("Shopify Development");
    await page.locator("dialog .parents > button").first().click();
    await expect(page.locator("dialog .children:visible")).toHaveCount(1);
    await page.locator("dialog .parents > button").first().click();
    await expect(page.locator("dialog .children:visible")).toHaveCount(0);
    await expect(page.locator("dialog .parents")).toBeVisible();
  } else {
    await page.locator("#svc").click();
    const trigger = await page.locator("#svc").boundingBox();
    const panel = await page.locator("#mega").boundingBox();
    expect(panel!.x + panel!.width / 2).toBeCloseTo(trigger!.x + trigger!.width / 2, 0);
    await page.locator(".parents button").nth(1).hover();
    await expect(page.locator(".children:visible")).toContainText("Shopify Development");
    await page.keyboard.press("Escape");
    await expect(page.locator("#svc")).toBeFocused();
  }
});

test("platform cards scroll and respect reduced motion", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#platform");
  await section.scrollIntoViewIfNeeded();
  await expect(section.getByRole("listitem")).toHaveCount(28);
  // Native image dragging would interrupt dragging the row.
  await expect(section.locator('img:not([draggable="false"])')).toHaveCount(0);
  await expect(section.getByRole("button")).toHaveCount(0);
  const lane = section.locator(".lane").first();
  const position = () => lane.evaluate((el) => el.style.transform);
  const start = await position();
  await expect.poll(position).not.toBe(start);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(lane).toHaveCSS("transform", "none");
  await expect(section.locator("li:visible")).toHaveCount(28);
});

test("keyboard users can navigate each platform row", async ({ page }) => {
  await page.goto("/");
  const lanes = page.locator("#platform .lane");
  for (const lane of await lanes.all()) {
    await lane.focus();
    const position = () => lane.evaluate((el) => el.style.transform);
    await expect.poll(position).toContain("translateX");
    const before = await position();
    await page.keyboard.press("ArrowRight");
    await expect.poll(position).not.toBe(before);
    await page.keyboard.press("ArrowLeft");
    await expect.poll(position).toBe(before);
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("first paint fits and all platforms remain reachable", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("#services h2")).toBeVisible();
    await expect(page.locator(".stack-card")).toHaveCount(4);
    await expect(page.locator("#platform li:visible")).toHaveCount(28);
    for (const lane of await page.locator("#platform .lane").all()) {
      await expect(lane).toHaveCSS("overflow-x", "auto");
      await lane.locator("li:visible").last().scrollIntoViewIfNeeded();
      await expect(lane.locator("li:visible").last()).toBeInViewport();
    }
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBeTruthy();
  });
});

test("why and FAQ sections with footer link", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#why h2")).toBeVisible();
  await page.locator('footer a[href="#faq"]').click();
  await expect(page.locator("#faq h2")).toBeInViewport();
  const items = page.locator("#faq .faq-item");
  await expect(items).toHaveCount(14);
  await expect(items.first().locator("p")).toBeVisible();
  await items.nth(1).locator("summary").click();
  await expect(items.nth(1).locator("p")).toBeVisible();
  await expect(items.first().locator("p")).toBeHidden();
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBeTruthy();
});

test("services menu opens on hover on desktop", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "hover menu is desktop only");
  await page.goto("/");
  await page.locator("#svc").hover();
  await expect(page.locator("#mega")).toHaveClass(/open/);
  await page.locator(".parents button").nth(1).hover();
  await page.waitForTimeout(400);
  await expect(page.locator("#mega")).toHaveClass(/open/);
  await page.locator("#svc").click();
  await expect(page.locator("#mega")).toHaveClass(/open/);
  await page.mouse.move(20, 600);
  await expect(page.locator("#mega")).not.toHaveClass(/open/);
});

test("more FAQ questions can be revealed", async ({ page }) => {
  await page.goto("/");
  const last = page.locator("#faq .faq-item").last();
  await expect(last).toBeHidden();
  await page.locator("#faq .faq-more > summary").click();
  await expect(page.locator("#faq .faq-more > summary")).toBeHidden();
  await expect(page.locator("#faq .faq-item b")).toHaveText(
    Array.from({ length: 14 }, (_, i) => String(i + 1).padStart(2, "0")),
  );
  await expect(page.locator("#faq .faq-more .faq-item summary").first()).toBeFocused();
  await last.locator("summary").click();
  await expect(last.locator("p")).toBeVisible();
});

test("lists all 35 services in 7 areas", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#bento .tile li")).toHaveCount(35);
  await expect(page.locator("#mega .children button")).toHaveCount(35);
  await page.locator(".t-btn").first().click();
  await expect(page.locator("#shScope li")).toHaveCount(3);
  await expect(page.locator("#shExtra")).toBeHidden();
});

test("see all services stays put across categories", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "hover menu is desktop only");
  await page.goto("/");
  await page.locator("#svc").hover();
  const all = page.locator("#mega .seeServices");
  await expect(page.locator("#mega")).toHaveClass(/open/);
  await page.waitForTimeout(400);
  const top = (await all.boundingBox())!.y;
  for (const parent of await page.locator("#mega .parents button").all()) {
    await parent.hover();
    expect((await all.boundingBox())!.y).toBeCloseTo(top, 0);
  }
});
