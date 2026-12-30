import { chromium } from "playwright";
const b = await chromium.launch({
  proxy:
    process.env.PROXY_TEST && process.env.HTTPS_PROXY
      ? { server: process.env.HTTPS_PROXY }
      : undefined,
  executablePath: process.env.CHROME_PATH || chromium.executablePath(),
  args: ["--no-sandbox"],
});
for (const [width, height, name] of [
  [1440, 960, "desktop"],
  [390, 844, "mobile"],
]) {
  const p = await b.newPage({
    ignoreHTTPSErrors: !!process.env.PROXY_TEST,
    viewport: { width, height },
    reducedMotion: "reduce",
  });
  p.on("pageerror", console.error);
  await p.goto((process.env.BASE || "http://localhost:4173") + "/", {
    waitUntil: "networkidle",
  });
  await p.screenshot({ path: "docs/" + name + ".png" });
}
await b.close();
