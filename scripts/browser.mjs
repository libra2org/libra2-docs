import { createRequire } from "node:module";
import { resolve } from "node:path";
const tools = createRequire(resolve(process.env.DOCS_BROWSER_TOOLS || ".", "package.json"));
const { chromium } = tools("playwright-core");
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const d = process.env.DOCS_QA_OUTPUT;
if (!d) throw Error("Set DOCS_QA_OUTPUT");
fs.mkdirSync(d, { recursive: true });
const { serve } = await import(pathToFileURL(process.cwd() + "/scripts/preview.mjs"));
const srv = serve().listen(0, "127.0.0.1");
await new Promise((r) => srv.on("listening", r));
const origin = "http://127.0.0.1:" + srv.address().port;
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  headless: true,
  args: [
    "--disable-background-networking",
    "--disable-sync",
    "--no-first-run",
    "--disable-component-update",
    "--host-resolver-rules=MAP * ~NOTFOUND,EXCLUDE 127.0.0.1",
  ],
});
const errors = [],
  checks = [],
  axe = [];
try {
  for (const [label, width, height] of [
    ["desktop", 1440, 1024],
    ["tablet", 820, 1180],
    ["mobile", 390, 844],
  ]) {
    const p = await browser.newPage({ viewport: { width, height } });
    p.setDefaultTimeout(5000);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route("**/*", (route) => {
      const url = route.request().url();
      if (url.startsWith(origin + "/") || url.startsWith("file:")) return route.continue();
      errors.push(url);
      return route.abort();
    });
    for (const mode of ["dark", "light"]) {
      for (const page of [
        "/",
        "/zh/",
        "/abft/",
        "/wallet/",
        "/agentorg/",
        "/zh/agentorg/",
        "/es/agentorg/",
        "/exchange/",
        "/zh/exchange/",
        "/es/exchange/",
        "/transport/",
        "/orders/",
        "/operators/",
        "/zh/training/",
        "/es/controls/",
        "/es/succession/",
        "/zh/charter/",
        "/evidence/",
        "/intelligence/",
        "/alink/",
        "/verify/",
        "/es/move/",
        "/reference/",
        "/zh/start/",
        ...["", "/zh", "/es"].flatMap((lang) =>
          [
            "forgottenorder",
            "safeactions",
            "righttoleave",
            "secondclient",
            "effects",
            "signedoffers",
            "handover",
            "rail",
            "tradeoffs",
            "continuityxx",
            "participant",
            "procure",
            "supply",
            "window",
            "portfolio",
            "protection",
            "consume",
            "reentry",
            "capability",
            "registry",
            "quotation",
            "graph",
            "witness",
            "release",
            "margin",
            "renew",
            "stranger",
            "membership",
            "workshop",
            "proofreader",
            "autonomy",
            "channels",
            "submit",
            "receipt",
            "operator",
            "renewals",
            "rotation",
            "accounts",
          ].map((slug) => lang + "/" + slug + "/"),
        ),
      ]) {
        await p.goto(origin + page);
        if (mode !== (await p.locator("html").getAttribute("data-theme")))
          await p.locator("#theme").click();
        if (page.endsWith("/handover/")) {
          assert.equal(await p.locator("main .purchase ol a").count(), 4);
          await p.keyboard.press("/");
          await p.selectOption("#version", "XXI");
          await p.fill("#query", "v210-recovery");
          await p.waitForSelector("#results a");
          await p.selectOption("#version", "XXII");
          await p.fill("#query", "v220-last-invoice");
          await p.waitForSelector("#results a");
          await p.keyboard.press("Escape");
        }
        if (page.endsWith("/stranger/") || page.endsWith("/proofreader/")) {
          assert.equal(await p.locator('main .purchase a[href="/ref/1.0.0-rc.2.json"]').count(), 1);
          assert.equal(await p.locator("main .purchase ol a").count(), 4);
          assert.equal(await p.locator("main .purchase ul a").count(), 5);
          await p.keyboard.press("/");
          await p.selectOption("#version", "XIX");
          await p.fill("#query", "v190-receipt");
          await p.waitForSelector("#results a");
          await p.keyboard.press("Escape");
        }
        if (page.endsWith("/participant/") || page.endsWith("/reentry/")) {
          assert.equal(await p.locator('main .purchase a[href="/ref/1.0.0-rc.1.json"]').count(), 1);
          assert.equal(await p.locator("main .purchase ol a").count(), 8);
          await p.keyboard.press("/");
          await p.selectOption("#version", "XVIII");
          await p.fill("#query", "v180-concurrency");
          await p.waitForSelector("#results a");
          await p.keyboard.press("Escape");
        }
        if (page.endsWith("/capability/") || page.endsWith("/renew/")) {
          assert.equal(await p.locator('main .purchase a[href="/ref/0.9.0.json"]').count(), 1);
          assert.equal(await p.locator("main .purchase ol a").count(), 8);
          await p.keyboard.press("/");
          await p.selectOption("#version", "XVII");
          await p.fill("#query", "v170-production");
          await p.waitForSelector("#results a");
          await p.keyboard.press("Escape");
        }
        if (page.endsWith("/autonomy/") || page.endsWith("/operator/")) {
          assert.equal(await p.locator('main .purchase a[href="/ref/0.8.0.json"]').count(), 1);
          assert.equal(await p.locator("main .purchase ol a").count(), 8);
          await p.keyboard.press("/");
          await p.selectOption("#version", "XVI");
          await p.fill("#query", "v160-verification");
          await p.waitForSelector("#results a");
          await p.keyboard.press("Escape");
        }
        if (page.includes("exchange")) {
          await p.locator("#choose select").selectOption("7");
          assert.equal(await p.locator("#decision").getAttribute("data-result"), "settled");
          await p.locator("#budget").fill("300000");
          assert.equal(await p.locator("#decision").getAttribute("data-result"), "declined");
        }
        if (page.includes("transport"))
          assert.equal(await p.locator(".purchase details").count(), 22);
        if (page.includes("agentorg")) {
          const items = p.locator("#follow-org details");
          assert.equal(await items.count(), 6);
          for (const details of await items.all()) {
            await details.locator("summary").click();
            assert(await details.locator("p").isVisible());
          }
        }
        if (page.includes("alink")) await p.waitForSelector("textarea");
        if (page === "/" || page === "/zh/") await p.waitForSelector("#stage h3");
        const excess = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        checks.push({ label, page, mode, excess });
        if (excess > 0) errors.push({ page, width, excess });
        if (page === "/" || page === "/zh/" || page === "/alink/")
          await p.screenshot({
            path: d + "/" + label + "-" + mode + "-" + (page.split("/")[1] || "home") + ".png",
          });
        if (label === "desktop") {
          const js = fs.readFileSync(tools.resolve("axe-core/axe.min.js"), "utf8");
          await p.evaluate(js);
          const issues = await p.evaluate(async () =>
            (
              await window.axe.run(document, {
                runOnly: {
                  type: "tag",
                  values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
                },
              })
            ).violations.map((x) => [x.id, x.nodes.length, x.nodes[0].target]),
          );
          axe.push({ page, mode, issues });
        }
        if (page === "/") {
          await p.locator('[data-step="16"]').click();
          assert.match(await p.innerText("#stage"), /1050000/);
          await p.selectOption("#fault", "5");
          assert.match(await p.innerText("#stage"), /Wait for quorum/);
          for (let fault = 1; fault <= 10; fault++) {
            await p.selectOption("#fault", String(fault));
            assert.doesNotMatch(await p.innerText("#stage"), /FINALIZED/);
            assert.match(await p.innerText("#stage"), /newPaymentAuthorized": false/);
          }
          await p.keyboard.press("/");
          await p.fill("#query", "如何验证一笔原生交易？");
          await p.waitForSelector("#results a");
          assert.equal(await p.locator("#results a").first().getAttribute("href"), "/verify/");
          await p.keyboard.press("Escape");
        }
        if (page === "/abft/") {
          await p.locator("#experiment button").first().click();
          assert.match(await p.innerText("#verdict"), /halted/);
          await p.locator("#experiment select").last().selectOption("2");
          assert.match(await p.innerText("#verdict"), /V[0-6]/);
        }
        if (page === "/wallet/") {
          await p.locator("#experiment input").first().fill("1");
          assert.match(await p.innerText("#verdict"), /REFUSE/);
        }
        if (page === "/alink/") {
          assert.match(await p.innerText("#verdict"), /^VALID/);
          await p.locator("#experiment button").first().click();
          assert.match(await p.innerText("#verdict"), /^INVALID/);
        }
      }
    }
    await p.close();
  }
} finally {
  fs.writeFileSync(d + "/qa.json", JSON.stringify({ checks, axe, errors }, null, 2));
  console.log(checks.length, axe.filter((x) => x.issues.length).length, errors.length);
  await browser.close();
  srv.close();
}
assert(!errors.length && !axe.some((v) => v.issues.length));
