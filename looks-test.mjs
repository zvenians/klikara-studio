import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const base = process.env.BASE || "http://127.0.0.1:4174";
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH || chromium.executablePath(),
  proxy:
    process.env.PROXY_TEST && process.env.HTTPS_PROXY
      ? { server: process.env.HTTPS_PROXY }
      : undefined,
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({
    ignoreHTTPSErrors: !!process.env.PROXY_TEST,
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(20000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (
      m.type() === "error" &&
      m.text() !== "INFO: Created TensorFlow Lite XNNPACK delegate for CPU."
    )
      errors.push(m.text().slice(0, 260));
  });
  p.on("request", (r) => {
    if (r.url().startsWith("http") && !r.url().startsWith(base))
      errors.push(r.url().slice(0, 100));
  });
  if (!process.env.BASE)
    await p.route("**/*", async (r) => {
      if (!r.request().isNavigationRequest()) return r.continue();
      const resp = await r.fetch();
      await r.fulfill({
        response: resp,
        headers: {
          ...resp.headers(),
          "content-security-policy": JSON.parse(fs.readFileSync("vercel.json"))
            .headers[0].headers[0].value,
        },
      });
    });
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const old = { name: "Pesta", frame: 4, filter: 0 };
  await p.goto(base + "/studio#" + encodeURIComponent(JSON.stringify(old)));
  await p.getByText("Pesta", { exact: true }).waitFor();
  const buttons = p.locator(".choices button");
  assert.equal(await buttons.count(), 36);
  await click("Sakura, 1 foto");
  await p.locator("input[type=file]").setInputFiles("public/f2.webp");
  await click("Filter");
  assert.equal(await buttons.count(), 24);
  await click("Film");
  await click("Latar");
  assert.equal(await buttons.count(), 34);
  await click("Bali");
  await p.locator(".screen canvas").waitFor();
  await p.waitForFunction(
    () =>
      !document.querySelector(".prompt")?.textContent.includes("Menyiapkan"),
    undefined,
    { timeout: 45000 },
  );
  console.log("Segmentation:", await p.locator(".screen").innerText(), errors);
  await p.screenshot({ path: "/tmp/style.png" });
  assert.equal(await p.locator(".prompt").count(), 0);
  const pixels = () =>
    p
      .locator(".screen canvas")
      .evaluate((c) => [...c.getContext("2d").getImageData(0, 0, 1, 1).data]);
  const first = await pixels();
  await click("Biru pasfoto");
  await p.waitForFunction(
    () =>
      document
        .querySelector(".screen canvas")
        .getContext("2d")
        .getImageData(0, 0, 1, 1).data[3] > 0,
  );
  assert.notDeepEqual(await pixels(), first);
  await click("Daisy");
  await click("Lihat hasil");
  await p.locator(".preview img").waitFor();
  await p.screenshot({ path: "/tmp/composed.png" });
  await click("Bingkai");
  await click("Sirkus, 1 foto");
  await p.locator(".preview img").waitFor();
  await click("Kembali mengedit");
  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await p.setViewportSize({ width, height: 844 });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    );
  }
  await p.goto(base + "/bingkai");
  await p.locator(".catalog a").first().waitFor();
  assert.equal(await p.locator(".catalog a").count(), 36);
  await p.locator(".catalog img").evaluateAll((els) =>
    Promise.all(
      els.map((e) => {
        e.loading = "eager";
        return e.decode();
      }),
    ),
  );
  await p.screenshot({ path: "/tmp/catalog.png" });
  console.log(
    "frame gallery, legacy QR, compositing, backgrounds and export OK",
    errors,
  );
  await click("Fandom");
  assert.equal(await p.locator(".catalog a").count(), 12);
  await p.locator(".catalog a").filter({ hasText: "BTS" }).click();
  await p.getByText("BTS · 3 foto", { exact: true }).waitFor();
  await click("Fandom");
  await click("Marvel, 4 foto");
  await p
    .locator("input[type=file]")
    .setInputFiles([
      "public/f2.webp",
      "public/f3.webp",
      "public/f6.webp",
      "public/f1.webp",
    ]);
  await click("Lihat hasil");
  await p.locator(".preview img").waitFor();
  await p.screenshot({ path: "/tmp/marvel.png" });
  await click("Kembali mengedit");
  await click("Hapus latar · PNG transparan");
  await p.locator(".cut canvas").waitFor({ timeout: 60000 });
  await click("Kembali ke studio");
  await p.goto(base + "/hapus-latar");
  const test = await p.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 480;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 640, 480);
    ctx.fillStyle = "#164D22";
    ctx.beginPath();
    ctx.roundRect(215, 130, 210, 310, 35);
    ctx.fill();
    ctx.fillRect(278, 50, 84, 100);
    ctx.fillStyle = "#222";
    ctx.fillRect(270, 25, 100, 55);
    ctx.fillStyle = "#f48416";
    ctx.fillRect(215, 220, 210, 128);
    return c.toDataURL().split(",")[1];
  });
  await p
    .locator("input[type=file]")
    .setInputFiles({
      name: "bottle.png",
      mimeType: "image/png",
      buffer: Buffer.from(test, "base64"),
    });
  await p.waitForFunction(
    () =>
      document.querySelector(".cut canvas") ||
      document.querySelector("p[role=status]")?.textContent.startsWith("Gagal"),
    undefined,
    { timeout: 90000 },
  );
  console.log("object", await p.locator("p[role=status]").innerText(), errors);
  await p.screenshot({ path: "/tmp/object.png" });
  const alpha = async () =>
    p.locator(".cut canvas").evaluate((el) => {
      const c = el.getContext("2d");
      return [
        c.getImageData(0, 0, 1, 1).data[3],
        c.getImageData(el.width / 2, el.height / 2, 1, 1).data[3],
      ];
    });
  assert.deepEqual(await alpha(), [0, 255]);
  await click("Hapus");
  await p.locator(".cut canvas").click();
  assert.deepEqual(await alpha(), [0, 0]);
  await click("Urungkan kuas");
  assert.deepEqual(await alpha(), [0, 255]);
  const pending = p.waitForEvent("download");
  await click("Unduh PNG transparan");
  assert.equal((await pending).suggestedFilename(), "klikara-transparan.png");
  console.log("object segmentation, erase, undo, PNG OK");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
