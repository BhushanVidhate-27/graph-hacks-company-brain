// Run against a local disposable backend; creates synthetic accounts and files.
import assert from "node:assert/strict";
const { chromium } = await import(process.env.HELIO_PLAYWRIGHT_MODULE || "playwright");
const base = process.argv[2] || "http://127.0.0.1:8082";
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base))
  throw new Error("Use a disposable loopback test service.");
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.HELIO_TEST_CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.route("https://fonts.googleapis.com/**", (route) => route.abort());
  const email = `qa-${Date.now()}@example.test`;
  await page.goto(base + "/signup?next=/workspace");
  await page.getByLabel("Your name").fill("Local QA");
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("qa-private-long-password");
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByRole("heading", { name: "Your workspace." }).waitFor();
  await page.getByRole("button", { name: /Personal/ }).click();
  await page.getByRole("heading", { name: "Personal brain", exact: true }).waitFor();
  await page
    .getByLabel("Document", { exact: true })
    .setInputFiles({
      name: "qa-source.md",
      mimeType: "text/markdown",
      buffer: Buffer.from(
        "The launch passphrase is crimson-orbit. Helio keeps this in a personal source.",
      ),
    });
  await page.getByRole("button", { name: "Upload to this brain" }).click();
  await page.getByRole("status").filter({ hasText: "was added" }).waitFor();
  await page.getByRole("textbox", { name: "Search this brain" }).fill("crimson-orbit");
  await page.getByRole("button", { name: "Search brain" }).click();
  await page.locator("article.match").filter({ hasText: "crimson-orbit" }).waitFor();
  const source = page.getByRole("link", { name: "Open original source" }).first();
  const original = await page.request.get(new URL(await source.getAttribute("href"), base).href);
  assert.equal(original.status(), 200);
  assert.match(await original.text(), /crimson-orbit/);
  await page.getByRole("button", { name: /Company/ }).click();
  await page.getByRole("heading", { name: "Company brain", exact: true }).waitFor();
  await page.getByRole("textbox", { name: "Search this brain" }).fill("crimson-orbit");
  await page.getByRole("button", { name: "Search brain" }).click();
  await page.getByText("0 matching passages", { exact: true }).waitFor();
  await page.getByRole("button", { name: /Agent/ }).click();
  await page.getByRole("button", { name: "Create scoped key" }).click();
  await page.locator("pre.secret").waitFor();
  const secret = await page.locator("pre.secret").textContent();
  const brain = (await (await page.request.get(base + "/api/brains")).json()).brains.find(
    (b) => b.kind === "agent",
  );
  assert.equal(
    (
      await page.request.post(base + `/api/brains/${brain.id}/retrieve`, {
        headers: { Authorization: "Bearer " + secret },
        data: { query: "anything" },
      })
    ).status(),
    200,
  );
  await page.getByRole("button", { name: "I have saved it · Hide key" }).click();
  await page.getByRole("button", { name: "Revoke", exact: true }).click();
  await page.getByRole("button", { name: "Revoke key", exact: true }).click();
  await page.waitForFunction(() => !document.querySelector(".key-row"));
  assert.equal(
    (
      await page.request.post(base + `/api/brains/${brain.id}/retrieve`, {
        headers: { Authorization: "Bearer " + secret },
        data: { query: "anything" },
      })
    ).status(),
    401,
  );
  await page.goto(base + "/pay?plan=starter");
  await page
    .getByText("Payments are not available on this deployment yet.", { exact: false })
    .waitFor();
  assert.equal(await page.getByRole("button", { name: "Continue to secure checkout" }).count(), 0);
  await page.goto(base + "/payment/success");
  await page.getByRole("heading", { name: "Checking your payment." }).waitFor();
  assert.equal(
    await page.getByRole("heading", { name: "Your plan is ready." }).count(),
    0,
    "A bare return URL cannot confirm payment",
  );
  await page.goto(base + "/account");
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await page.getByRole("heading", { name: "Log in", exact: true }).waitFor();
  await page.getByLabel("Email or username").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("qa-private-long-password");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await page.waitForURL(/\/workspace$/);
  for (const route of [
    "/workspace",
    "/account",
    "/billing",
    "/pay?plan=starter",
    "/forgot-password",
    "/team-settings",
  ]) {
    console.log("Checking responsive route:", route);
    await page.goto(base + route);
    await page.getByRole("heading", { level: 1 }).waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      route + " overflows on mobile",
    );
    await page.setViewportSize({ width: 1440, height: 1000 });
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: signup/login/logout; separate brains; upload/retrieval/original; agent key/revocation; disabled unconfigured checkout; return URL cannot confirm payment; account routes fit mobile; no browser errors.",
  );
} finally {
  await browser.close();
}
