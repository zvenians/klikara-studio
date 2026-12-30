import { backgrounds } from "./styles";
export async function image(src: string) {
  const im = new Image();
  im.src = src;
  await im.decode();
  return im;
}
export async function portrait(src: string, bg = 0) {
  const im = await image(src);
  if (!bg) return im;
  const layer = await (await import("./portrait")).mask(im);
  const preset = backgrounds[bg],
    out = document.createElement("canvas");
  out.width = out.height = im.width;
  const c = out.getContext("2d")!;
  c.drawImage(im, 0, 0);
  c.globalCompositeOperation = "destination-in";
  c.imageSmoothingQuality = "high";
  c.drawImage(layer, 0, 0, out.width, out.height);
  c.globalCompositeOperation = "destination-over";
  if (preset.image)
    c.drawImage(await image(preset.image), 0, 0, out.width, out.height);
  else {
    if (preset.pattern) {
      const pat = c.createPattern(await image(preset.pattern), "repeat")!;
      pat.setTransform(new DOMMatrix().scale(2.4));
      c.fillStyle = pat;
      c.fillRect(0, 0, out.width, out.height);
    }
    c.fillStyle = preset.color;
    c.fillRect(0, 0, out.width, out.height);
  }
  return out;
}
export function backgroundError(e: unknown) {
  return e instanceof Error && e.message.startsWith("Subjek ")
    ? e.message
    : "Latar gagal diproses. Periksa koneksi atau pilih latar Asli.";
}
