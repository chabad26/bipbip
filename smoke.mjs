import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const width of [1366, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 820 } });
    page.setDefaultTimeout(9000);
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 200));
    });
    const host = width < 950 ? "127.0.0.1" : "localhost";
    await page.goto(`http://${host}:3110`);
    await page.waitForSelector(".selection button");
    await page.screenshot({ path: "/tmp/accueil" + width + ".png" });
    await page.locator(".hero input").fill("musee");
    await page.locator(".hero button").click();
    await page.waitForSelector("article");
    assert.equal(await page.locator("article").count(), 2);
    await page.goBack();
    await page.locator(".hero a").click();
    if (width < 950) await page.locator(".switch").click();
    await page.waitForSelector("article");
    await page.waitForTimeout(1700);
    await page.screenshot({ path: "/tmp/bip" + width + ".png" });
    await page.locator(".heart").first().click();
    await page.locator("header nav a").last().click();
    await page.getByRole("heading",{name:"Mes favoris"}).waitFor();
    await page.waitForSelector("article");
    assert.equal(await page.locator("article").count(), 1);
    await page.locator("header nav a").nth(1).click();
    await page.waitForSelector("article:nth-child(2)");
    await page.locator("input[type=search]").fill("musee");
    assert.equal(await page.locator("article").count(), 2);
    if (width < 950) await page.locator(".switch").click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: "/tmp/map" + width + ".png" });
    await page.locator(".pin").first().click();
    await page.waitForSelector("dialog[open]");
    assert.deepEqual(errors, []);
    console.log(width, "ok");
  }
} finally {
  await browser.close();
}
