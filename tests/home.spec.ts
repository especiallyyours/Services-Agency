import slides from "../src/data/hero.json" with { type: "json" };
import divisions from "../src/data/divisions.json" with { type: "json" };
import { test, expect } from "@playwright/test";
test("responsive hero, services, work options and stories", async ({
  page,
}, info) => {
  const errors: string[] = [];
  // A skipped fade between pages is harmless; the browser reports it as an error when busy.
  page.on("pageerror", (e) => {
    if (!e.message.startsWith("Transition was aborted")) errors.push(e.message);
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const mobile = info.project.name === "phone";
  await expect(page.locator("#siteHeader .logo")).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  await expect(page.locator("#openBox h1:visible")).toHaveText(
    slides[0].title + " " + slides[0].accent,
  );
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBeTruthy();
  await expect(page.locator("#services article")).toHaveCount(5);
  await expect(page.locator(".stack-card")).toHaveCount(4);
  await expect(page.locator("#stories>div")).toHaveCount(5);
  if (mobile) await page.locator("header .menu").click();
  await page
    .locator(mobile ? "#mobileNav" : "footer")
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
    await expect(menu.locator("a").first()).toBeFocused();
    await expect(menu.locator("a")).toHaveCount(8);
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
    await expect(menu).toBeHidden();
    await button.click();
    await menu.getByRole("link", { name: divisions[0].label }).click();
    await expect(page).toHaveURL(/\/services\/technology\/?$/);
    await page.goto("/");
    for (const id of ["projects", "testimonials", "faq"]) {
      await button.click();
      await menu.locator('a[href="#' + id + '"]').click();
      await expect(menu).toBeHidden();
      await expect(page.locator("#" + id + " h2")).toBeInViewport();
    }
  } else {
    const triggers = page.locator('#siteHeader nav[aria-label="Main navigation"] button');
    await expect(triggers).toHaveText(divisions.map((d) => d.label));
    await triggers.first().press("ArrowDown");
    const tiles = page.locator("#mega .tiles:visible a");
    await expect(tiles).toHaveCount(divisions[0].categories.length);
    await expect(tiles.first()).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(tiles.nth(1)).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(triggers.first()).toBeFocused();
    await expect(page.locator("#mega")).not.toHaveClass(/open/);
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("header is transparent over the hero before any script runs", async ({
    page,
  }) => {
    await page.goto("/");
    const header = page.locator("#siteHeader");
    await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    const hero = await page.locator("#openBox").boundingBox();
    expect(hero!.y).toBe(0);
  });
  test("first paint fits without JavaScript", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("#services h2")).toBeVisible();
    await expect(page.locator(".stack-card")).toHaveCount(4);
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
  const trigger = page.locator('#siteHeader nav[aria-label="Main navigation"] button').nth(1);
  await trigger.hover();
  await expect(page.locator("#mega")).toHaveClass(/open/);
  await page.locator("#mega .tiles:visible a").nth(1).hover();
  await page.waitForTimeout(400);
  await expect(page.locator("#mega")).toHaveClass(/open/);
  await trigger.click();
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

test("each division page lists every service", async ({ page }) => {
  for (const division of divisions) {
    await page.goto("/services/" + division.slug);
    await expect(page.locator(".sx-list li")).toHaveText(division.categories.flatMap((c) => c.services));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  }
  // Asking about a category preselects it on the enquiry form.
  await page.goto("/services/technology#cloud-computing-infrastructure");
  await page.locator("#cloud-computing-infrastructure .sx-ask").click();
  await expect(page.locator('select[name="service"]')).toHaveValue("Cloud Computing & Infrastructure");
});

test("homepage division cards link to their pages", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#services article")).toHaveCount(5);
  await expect(page.locator("#services li a")).toHaveCount(27);
  await page.locator("#services article").first().getByRole("link", { name: /View all/ }).click();
  await expect(page).toHaveURL(/\/services\/technology\/?$/);
});

test("Cinematic banner advances every three seconds", async ({ page }) => {
  await page.goto("/");
  const active = page.locator(".arch img.active");
  await expect(active).toHaveAttribute("src", slides[0].image);
  await page.waitForTimeout(2100);
  await expect(active).toHaveAttribute("src", slides[0].image, {
    timeout: 200,
  });
  await expect(active).toHaveAttribute("src", slides[1].image, {
    timeout: 2100,
  });
});
test("responsive images and hero destinations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const header = page.locator("#siteHeader");
  for (const slide of slides) {
    await expect(header).toHaveClass(/over-photo/);
    const image = page.locator(".arch img.active");
    await expect
      .poll(() =>
        image.evaluate((el: HTMLImageElement) =>
          el.naturalWidth ? new URL(el.currentSrc).pathname : "",
        ),
      )
      .toBe(
        page.viewportSize()!.width >= page.viewportSize()!.height
          ? slide.landscape
          : slide.image,
      );
    await expect(page.locator(".explore")).toHaveAttribute("data-href", slide.href);
    await page.locator("#openBox").press("ArrowRight");
  }
  await page.locator(".explore").click();
  await expect(page).toHaveURL(new RegExp(slides[0].href.split("#")[1] + "$"));
});

test("the hero draws a network around a click, but not with reduced motion", async ({ page }) => {
  // Counts the pinkish pixels of the connecting lines.
  const lines = () =>
    page.locator("#openBox .network").evaluate((canvas: HTMLCanvasElement) => {
      const data = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
      let count = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i + 3] && data[i] > 200 && data[i + 1] < 180) count++;
      return count;
    });
  await page.goto("/");
  await page.locator("#openBox").click({ position: { x: 200, y: 200 } });
  await expect.poll(lines).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(lines).toBe(0);
});

for (const [width, height] of [[1024, 600], [1280, 580], [1920, 1080]]) {
  test(`desktop ${width}x${height} fits without hiding content`, async ({ page }, info) => {
    test.skip(info.project.name === "phone", "desktop sizes only");
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    // Every stacked card can be seen down to its bottom edge before the next one covers it.
    await expect
      .poll(() =>
        page.locator(".stack-card").evaluateAll((cards) =>
          Math.max(...cards.map((c) => parseFloat((c as HTMLElement).style.top) + (c as HTMLElement).offsetHeight - innerHeight)),
        ),
      )
      .toBeLessThanOrEqual(0);
  });
}

for (const [width, height, scale] of [[1366, 700, 1], [2560, 1300, 1.55], [3840, 2000, 2.3]]) {
  test(`${width}x${height} is scaled to the screen`, async ({ page }, info) => {
    test.skip(info.project.name === "phone", "desktop sizes only");
    await page.setViewportSize({ width, height });
    await page.goto("/");
    expect(await page.evaluate(() => Number(getComputedStyle(document.documentElement).zoom))).toBe(scale);
    // The banner fills the screen exactly, and nothing spills sideways.
    expect((await page.locator("#openBox").boundingBox())!.height).toBeCloseTo(height, -1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}
