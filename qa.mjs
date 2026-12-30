import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
const base = process.env.BASE || "http://127.0.0.1:4174";
const b = await chromium.launch({
  proxy:
    process.env.PROXY_TEST && process.env.HTTPS_PROXY
      ? { server: process.env.HTTPS_PROXY }
      : undefined,
  executablePath: process.env.CHROME_PATH || chromium.executablePath(),
  args: [
    "--no-sandbox",
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
});
try {
  const ctx = await b.newContext({
    reducedMotion: "reduce",
    ignoreHTTPSErrors: !!process.env.PROXY_TEST,
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(16000);
  let errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 120));
  });
  const go = async (path) => {
    const r = await p.goto(base + path);
    assert.equal(r.status(), 200);
    await p.waitForSelector("h1");
    await p.evaluate(() => document.fonts.ready);
  };
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  for (const url of [
    "/",
    "/studio",
    "/hapus-latar",
    "/acara",
    "/album",
    "/bingkai",
    "/bantuan",
    "/privasi",
  ]) {
    await go(url);
    for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await p.setViewportSize({ width, height: 900 });
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        errors.push("overflow " + url + width);
    }
    const a = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    console.log(
      url,
      await p.title(),
      a.violations.map((v) => [v.id, v.nodes[0].target]),
    );
    if (a.violations.length) errors.push("axe " + url);
  }
  console.log(errors);
  await go("/bantuan");
  await p.getByRole("searchbox").fill("4R");
  assert.equal(await p.locator("article").count(), 1);
  await go("/bingkai");
  await p.locator("select").selectOption("1");
  await p.locator(".catalog a").first().click();
  await p.waitForSelector(".screen");
  const up = p.locator("input[type=file]");
  await up.setInputFiles({
    name: "bad.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("bad"),
  });
  await p.getByText(/Gunakan JPG/).waitFor();
  await up.setInputFiles("public/f0.webp");
  await click("Lihat hasil");
  await p.locator(".preview img").waitFor();
  await p.locator("select").selectOption("Story");
  await p.waitForFunction(
    () => document.querySelector(".preview img")?.naturalHeight === 1920,
  );
  await p.locator("select").selectOption("4R");
  await p.waitForFunction(
    () => document.querySelector(".preview img")?.naturalHeight === 1800,
  );
  const dl = p.waitForEvent("download");
  await click("Unduh PNG");
  assert.match((await dl).suggestedFilename(), /png$/);
  await click("Simpan ke album");
  await p.getByText(/Tersimpan di/).waitFor();
  await go("/album");
  await p.reload();
  await p.locator(".catalog img").waitFor();
  await p.getByRole("checkbox").check();
  p.on("dialog", (d) => d.accept());
  await click("Hapus pilihan (1)");
  await p.locator(".catalog img").waitFor({ state: "detached" });
  console.log("gallery album OK");
  await go("/studio");
  await click("Aktifkan kamera");
  await p.getByLabel("Timer").selectOption("0");
  await p.getByLabel("Isi semua").check();
  await click("Jepret");
  await click("Lihat hasil");
  await p.locator(".preview img").waitFor();
  console.log("fake camera OK");
  await go("/acara");
  const pw = "qa-" + crypto.randomUUID();
  const pass = p.locator("[name=pass]");
  await pass.fill(pw);
  await p.locator("[name=again]").fill(pw);
  await click("Buat panel");
  await click("Buat acara");
  await p.getByLabel("Nama di").fill("Pesta Uji");
  await p.getByRole("combobox", {name:"Latar"}).selectOption("25");
  await click("Simpan");
  await click("Bagikan QR");
  await p.locator("img[alt^=QR]").waitFor();
  const url = await p.getByText("Buka studio").getAttribute("href");
  assert.equal(
    JSON.parse(decodeURIComponent(new URL(url).hash.slice(1))).bg,
    25,
  );
  await click("Edit");
  await p.getByLabel("Nama di").fill("Acara Uji");
  await click("Simpan");
  const bk = p.waitForEvent("download");
  await click("Unduh cadangan terenkripsi");
  const path = await (await bk).path();
  await click("Kunci");
  await pass.fill("salah-sandi-uji");
  await click("Masuk");
  await p.getByText(/Periksa kata/).waitFor();
  assert.equal(await p.getByText("Buat acara").count(), 0);
  await pass.fill(pw);
  await click("Masuk");
  await p.getByRole("checkbox").check();
  await click("Hapus pilihan (1)");
  await p.getByText(/Tidak ada acara/).waitFor();
  await click("Kunci");
  await p.locator("input[type=file]").setInputFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: await (await import("node:fs/promises")).readFile(path),
  });
  await pass.fill(pw);
  await click("Pulihkan");
  await p.locator("label").filter({ hasText: "Acara Uji" }).waitFor();
  await p.goto(url);
  await p.getByRole("heading", { name: "Pesta Uji" }).waitFor();
  console.log("vault, wrong password, CRUD, QR, restore OK");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
