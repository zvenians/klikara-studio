import { openDB } from "idb";
export const frames = [
  { name: "Ceri", bg: "#ffe0e3", ink: "#ac1727", n: 3, cols: 1 },
  { name: "Klasik", bg: "#fffdf4", ink: "#301a17", n: 3, cols: 1 },
  { name: "Tengah Malam", bg: "#241f20", ink: "#fff5de", n: 4, cols: 1 },
  { name: "Langit", bg: "#c7e1ff", ink: "#142b64", n: 4, cols: 2 },
  { name: "Mentega", bg: "#ffe48a", ink: "#622814", n: 1, cols: 1 },
  { name: "Daun", bg: "#d4e6bd", ink: "#264b31", n: 2, cols: 1 },
];
export const poses = [
  "Pipi ketemu pipi",
  "Tatap teman di sebelah",
  "Pura-pura lihat hantu",
  "Senyum sampai mata hilang",
  "Sok jadi vokalis band",
  "Kedip satu mata",
  "Tahan ketawa",
  "Lihat ke atas",
  "Pose paling formal",
  "Tiru ekspresi teman",
];
export const filters = ["Asli", "Monokrom", "Senja", "Film", "Dingin"];
export const fx = [
  "none",
  "grayscale(1) contrast(1.13)",
  "sepia(.38) saturate(1.32)",
  "contrast(.9) sepia(.23) brightness(1.06)",
  "hue-rotate(15deg) saturate(.82)",
];
export type Preset = { name: string; frame: number; filter: number };
export const valid = (p: Preset) =>
  p &&
  typeof p.name === "string" &&
  /^[^<>]{1,32}$/u.test(p.name) &&
  Number.isInteger(p.frame) &&
  !!frames[p.frame] &&
  Number.isInteger(p.filter) &&
  !!filters[p.filter];
export const invite = (p: Preset) =>
  location.origin +
  "/studio#" +
  encodeURIComponent(
    JSON.stringify({ name: p.name, frame: p.frame, filter: p.filter }),
  );
export function fromHash(): Preset | null {
  try {
    const p = JSON.parse(decodeURIComponent(location.hash.slice(1)));
    return valid(p) ? p : null;
  } catch {
    return null;
  }
}
export const db = () =>
  openDB("klikara", 1, {
    upgrade(d) {
      d.createObjectStore("album");
      d.createObjectStore("vault");
    },
  });
export function download(data: string, name: string) {
  const a = document.createElement("a");
  a.href = data;
  a.download = name;
  a.click();
}
export function file(data: Blob, name: string) {
  const u = URL.createObjectURL(data);
  download(u, name);
  setTimeout(() => URL.revokeObjectURL(u), 30000);
}
export function canvas(w: number, h = w) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d")!;
}
export function square(
  im: HTMLVideoElement | ImageBitmap | HTMLImageElement,
  flip = false,
) {
  const w = im instanceof HTMLVideoElement ? im.videoWidth : im.width,
    h = im instanceof HTMLVideoElement ? im.videoHeight : im.height,
    s = Math.min(w, h);
  if (!s || w * h > 32000000) throw Error();
  const c = canvas(1080);
  if (flip) {
    c.translate(1080, 0);
    c.scale(-1, 1);
  }
  c.drawImage(im, (w - s) / 2, (h - s) / 2, s, s, 0, 0, 1080, 1080);
  return c.canvas.toDataURL("image/jpeg", 0.94);
}
export async function read(f: File) {
  const sig = [...new Uint8Array(await f.slice(0, 12).arrayBuffer())].join(",");
  if (
    f.size > 10000000 ||
    ![
      ["jpg|jpeg", "image/jpeg", "255,216,255,"],
      ["png", "image/png", "137,80,78,71,13,10,26,10,"],
      ["webp", "image/webp", "82,73,70,70,"],
    ].some(
      ([ext, mime, bytes]) =>
        new RegExp("\\.(" + ext + ")$", "i").test(f.name) &&
        mime === f.type &&
        sig.startsWith(bytes) &&
        (mime !== "image/webp" || sig.endsWith(",87,69,66,80")),
    )
  )
    throw Error();
  const bitmap = await createImageBitmap(f);
  try {
    return square(bitmap);
  } finally {
    bitmap.close();
  }
}
export type Shot = { src: string; x: number; y: number; zoom: number };
export const shot = (src: string): Shot => ({ src, x: 50, y: 50, zoom: 1 });
export async function render(
  list: Shot[],
  p: Preset,
  date: boolean,
  format: string,
) {
  const f = frames[p.frame],
    s = f.cols === 1 ? 1000 : 500,
    pad = 45,
    w = s * f.cols + pad * (1 + f.cols),
    rows = f.n / f.cols,
    h = (s + pad) * rows + 180;
  const c = canvas(w, h);
  c.fillStyle = f.bg;
  c.fillRect(0, 0, w, h);
  await document.fonts.ready;
  for (const [i, t] of list.entries()) {
    const im = new Image();
    im.src = t.src;
    await im.decode();
    const z = im.width / t.zoom;
    c.filter = fx[p.filter];
    c.drawImage(
      im,
      ((im.width - z) * t.x) / 100,
      ((im.height - z) * t.y) / 100,
      z,
      z,
      pad + (i % f.cols) * (s + pad),
      pad + Math.floor(i / f.cols) * (s + pad),
      s,
      s,
    );
  }
  c.filter = "none";
  c.textAlign = "center";
  c.fillStyle = f.ink;
  c.font = "850 64px Fraunces,serif";
  c.fillText(p.name.trim() || "Klikara", w / 2, h - (date ? 78 : 55), w - 90);
  if (date) {
    c.font = "bold 30px DM, sans-serif";
    c.fillText(
      new Date().toLocaleDateString("id-ID", { dateStyle: "long" }),
      w / 2,
      h - 28,
    );
  }
  if (format === "Strip") return c.canvas;
  const story = format === "Story",
    out = canvas(story ? 1080 : 1200, story ? 1920 : 1800);
  out.fillStyle = story ? "#f4eadc" : "white";
  out.fillRect(0, 0, out.canvas.width, out.canvas.height);
  const n = !story && h / w > 2 ? 2 : 1,
    cell = out.canvas.width / n,
    k = Math.min((cell - 48) / w, (out.canvas.height - (story ? 260 : 60)) / h);
  for (let j = 0; j < n; j++)
    out.drawImage(
      c.canvas,
      cell * j + (cell - w * k) / 2,
      (out.canvas.height - h * k) / 2,
      w * k,
      h * k,
    );
  return out.canvas;
}
