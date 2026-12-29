import slides from "../src/data/hero.json" with { type: "json" };
import { test, expect } from "@playwright/test";
test("responsive hero, services, work options and stories", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const mobile = info.project.name === "phone";
  await expect(page.locator("#siteHeader .logo")).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  await expect(page.locator("#openBox h1:visible")).toHaveText(slides[0].title + " " + slides[0].accent);
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBeTruthy();
  await page.getByRole("button", { name: slides[0].cta }).click();
  await expect(page.locator("#services h2")).toBeInViewport();
  await expect(page.locator(".stack-card")).toHaveCount(4);
  await expect(page.locator("#stories>div")).toHaveCount(5);
  for (const category of await page.locator(".categories button").all()) {
    await category.click();
    const button = page.locator(".overview:visible");
    await button.click();
    await expect(page.locator("#sheet")).toHaveClass(/open/);
    expect(await page.locator("#shScope li").count()).toBeGreaterThan(0);
    await page.keyboard.press("Escape");
    await expect(page.locator("#sheet")).not.toHaveClass(/open/);
    await expect(button).toBeFocused();
  }
  if (mobile) await page.locator("header .menu").click();
  await page
    .locator(mobile ? "#mobileNav" : "#siteHeader nav:first-of-type")
    .getByText("Ways to work", { exact: true })
    .click();
  await expect(page.locator("#projects h2")).toBeInViewport();
  expect(errors).toEqual([]);
});

test("browse service categories", async ({ page }, info) => {
  await page.goto("/");
  if (info.project.name === "phone") {
    const button = page.locator("#siteHeader .menu");
    const menu = page.locator("#mobileNav");
    await button.click();
    await expect(menu).toBeVisible();
    await expect(menu.locator("a").first()).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(menu.locator("a").nth(1)).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
    await expect(menu).toBeHidden();
    await button.click();
    await page.mouse.click(10, 610);
    await expect(menu).toBeHidden();
    for (const id of ["services", "projects", "testimonials", "faq"]) {
      await button.click();
      await menu.locator('a[href="#' + id + '"]').click();
      await expect(menu).toBeHidden();
      await expect(page.locator("#" + id + " h2")).toBeInViewport();
    }
  } else {
    await page.locator("#svc").click();
    const trigger = await page.locator("#svc").boundingBox();
    const panel = await page.locator("#mega").boundingBox();
    expect(panel!.x + panel!.width / 2).toBeCloseTo(
      trigger!.x + trigger!.width / 2,
      0,
    );
    await page.locator(".parents button").nth(1).hover();
    await expect(page.locator(".children:visible")).toContainText(
      "Shopify Development",
    );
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
  await expect(
    page.locator("#faq .faq-more .faq-item summary").first(),
  ).toBeFocused();
  await last.locator("summary").click();
  await expect(last.locator("p")).toBeVisible();
});

test("lists all 35 services in 7 areas", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#services details")).toHaveCount(35);
  await expect(page.locator("#mega .children button")).toHaveCount(35);
  await page.locator(".explore").click();
  await page.locator(".categories [data-area='0']").click();
  await page.locator(".overview:visible").click();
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

test("Studio hero advances without visible controls", async ({page}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator("#openBox .controls")).toHaveCount(0);
  await expect(page.locator(".arch .active")).toHaveAttribute("src", slides[1].image, {timeout: 9500});
});

test("Studio slides open the matching service across breakpoints", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await expect(page.locator(".arch .active")).toHaveCSS("animation-name","none");
  for (const width of [840,841]) {
    await page.setViewportSize({width,height:840});
    for (const {area:id,cta,image} of slides) {
      await expect(page.locator(".explore")).toHaveAccessibleName(cta);
      await expect(page.locator(".arch .active")).toHaveAttribute("src",image);
      await expect.poll(() => page.locator(".arch .active").evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await page.locator(".explore").click();
      await expect(page.locator("#area-"+id)).toBeVisible();
      await expect(page.locator("#services article:visible")).toHaveCount(1);
      await expect(page.locator("#services h2")).toBeInViewport();
      await page.locator("#openBox").press("ArrowRight");
    }
  }
});

test("service categories and expanded tasks keep the following section in place", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".explore").click();
  const top = () =>
    page
      .locator("#why")
      .evaluate((el) => el.getBoundingClientRect().top + scrollY);
  const initial = await top();
  for (const button of await page.locator(".categories button").all()) {
    await button.click();
    expect(await top()).toBeCloseTo(initial, 0);
    for (const task of await page
      .locator("#services article:visible summary")
      .all()) {
      await task.click();
      expect(await top()).toBeCloseTo(initial, 0);
    }
  }
});

test("sticky header stays white across the visible hero boundary", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const header = page.locator("#siteHeader");
  const height = (await header.boundingBox())!.height;
  const hero = (await page.locator("#openBox").boundingBox())!;
  for (const offset of [-8, 8, -8]) {
    await page.evaluate(
      (y) => window.scrollTo(0, y),
      hero.y + hero.height - height + offset,
    );
    await expect(header).toHaveCSS(
      "background-color",
      "rgb(255, 255, 255)",
    );
    await expect(header.locator(".logo img")).toHaveCSS(
      "filter",
      "none",
    );
    expect((await header.boundingBox())!.height).toBe(height);
  }
});
