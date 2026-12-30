import assert from "node:assert/strict";
const origin = process.env.BASE || "https://klikara-studio.vercel.app";
const titles = new Set();
for (const page of [
  "",
  "studio",
  "hapus-latar",
  "bingkai",
  "acara",
  "album",
  "privasi",
  "bantuan",
  "missing-route-check",
]) {
  const response = await fetch(new URL("/" + page, origin), {
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(response.status, page === "missing-route-check" ? 404 : 200);
  if (response.status === 404) continue;
  const html = await response.text();
  const title = html.match(/<title>(.+?)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title));
  titles.add(title);
  assert.ok(
    html.includes('rel="canonical" href="' + origin + "/" + page + '"'),
  );
  for (const [header, expected] of Object.entries({
    "permissions-policy": "camera=(self)",
    "content-security-policy": "frame-ancestors 'none'",
    "x-frame-options": "DENY",
    "x-content-type-options": "nosniff",
    "strict-transport-security": "max-age=",
    "referrer-policy": "no-referrer",
  }))
    assert.ok(response.headers.get(header)?.includes(expected), header);
  console.log(title);
}
