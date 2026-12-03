import assert from "node:assert/strict";
const { chromium } = await import(process.env.HELIO_PLAYWRIGHT_MODULE || "playwright");
const base = process.argv[2] || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.HELIO_TEST_CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.setDefaultTimeout(15000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors = [],
    media = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("request", (request) => {
    if (request.url().includes("rotating-ring.mp4")) media.push(request.url());
  });
  // Font stack already prefers the platform font. Avoid external stylesheet latency in local QA.
  await page.route("https://fonts.googleapis.com/**", (route) => route.abort());
  await page.addInitScript(() => {
    const names = new WeakMap();
    const get = WebGLRenderingContext.prototype.getUniformLocation;
    WebGLRenderingContext.prototype.getUniformLocation = function (program, name) {
      const location = get.call(this, program, name);
      if (location) names.set(location, name);
      return location;
    };
    const set = WebGLRenderingContext.prototype.uniform1f;
    WebGLRenderingContext.prototype.uniform1f = function (location, value) {
      if (location && names.get(location) === "angle") window.__brainAngle = value;
      return set.call(this, location, value);
    };
  });
  await page.goto(base);
  await page.locator(".brain-still.is-ready").waitFor();
  assert.match(await page.locator("h1").textContent(), /Technology that/);
  assert.equal(await page.getByText("Everything revolves", { exact: false }).count(), 0);
  assert.equal(await page.locator("canvas").count(), 1);
  assert.equal(media.length, 0, "Film loaded before the footer became visible");
  const first = await page.evaluate(() => window.__brainAngle);
  await page.waitForFunction((previous) => window.__brainAngle > previous, first);
  await page.getByRole("button", { name: "Adjust brain glow" }).click();
  const slider = page.getByRole("slider", { name: "Brain glow" });
  const box = await slider.boundingBox();
  const trigger = await page.getByRole("button", { name: "Adjust brain glow" }).boundingBox();
  assert(
    box.height > box.width && box.y + box.height <= trigger.y,
    "Glow slider must open vertically above its trigger",
  );
  await slider.fill("0");
  await page.waitForTimeout(100);
  const stopped = await page.evaluate(() => window.__brainAngle);
  await page.waitForTimeout(500);
  assert.equal(
    await page.evaluate(() => window.__brainAngle),
    stopped,
    "Pause did not stop rotation",
  );
  await slider.fill("55");
  await page.waitForFunction((previous) => window.__brainAngle > previous, stopped);
  await page.keyboard.press("Escape");
  const colour = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--brand-core").trim(),
  );
  assert.equal(colour, "#ff3b30");
  await page.locator(".footer-spinning-film").scrollIntoViewIfNeeded();
  await page.waitForFunction(
    () => {
      const video = document.querySelector(".footer-spinning-film video");
      return video && video.readyState >= 2 && !video.paused;
    },
    null,
    { timeout: 20000 },
  );
  assert(
    await page.locator("video").evaluate((video) => video.muted && video.loop && video.playsInline),
  );
  assert.equal(await page.locator("video").getAttribute("src"), "/media/rotating-ring.mp4");
  assert(
    await page
      .locator("video")
      .evaluate(
        (video) =>
          !video.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true })),
      ),
  );
  assert.equal(
    await page
      .locator(".footer-spinning-film")
      .evaluate((el) => getComputedStyle(el).borderTopWidth),
    "0px",
  );
  assert.equal(await page.locator("footer nav a").count(), 4);
  assert.equal(await page.locator("footer .directory-groups").count(), 0);
  await page.getByRole("button", { name: "Pause spinning film" }).click();
  assert(await page.locator("video").evaluate((video) => video.paused));
  await page.getByRole("button", { name: "Play spinning film" }).click();
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForFunction(() => document.querySelector("video").paused);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const reduced = await page.evaluate(() => window.__brainAngle);
  await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => window.__brainAngle), reduced);
  await page.locator(".footer-spinning-film").scrollIntoViewIfNeeded();
  assert(await page.locator("video").evaluate((video) => video.paused));
  for (const route of [
    "/",
    "/brains",
    "/sources",
    "/how-it-works",
    "/trust",
    "/pricing",
    "/about",
    "/privacy",
    "/search",
    "/pages",
    "/landing",
    "/blog-post",
  ]) {
    await page.goto(base + route);
    await page.getByRole("heading", { level: 1 }).waitFor();
    assert.equal(
      await page.locator(".brain-background").count(),
      1,
      route + " has inconsistent backgrounds",
    );
    assert.equal(await page.locator("canvas").count(), 1, route + " has duplicate scene canvases");
    await page.setViewportSize({ width: 390, height: 844 });
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      route + " overflows on mobile",
    );
    await page.setViewportSize({ width: 1440, height: 1000 });
  }
  await page.goto(base + "/pages");
  assert.equal(await page.locator(".directory-groups nav").count(), 4);
  assert.equal(await page.locator(".directory-groups a").count(), 31);
  assert.deepEqual(errors, []);
  console.log(
    "PASS: original hero retained; convergence removed; one real-model background per page; logo-red theme; vertical glow control; lazy borderless ring video with context menu disabled; reduced motion; routes at desktop/mobile; no browser errors.",
  );
} finally {
  await browser.close();
}
