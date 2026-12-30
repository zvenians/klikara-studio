import { ImageSegmenter } from "@mediapipe/tasks-vision";
import loader from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import binary from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
let model: Promise<ImageSegmenter> | undefined;
const masks = new Map<string, HTMLCanvasElement>();
export async function mask(im: HTMLImageElement) {
  const found = masks.get(im.src);
  if (found) return found;
  model ??= ImageSegmenter.createFromOptions(
    { wasmLoaderPath: loader, wasmBinaryPath: binary },
    {
      baseOptions: { modelAssetPath: "/selfie.tflite", delegate: "CPU" },
      runningMode: "IMAGE",
      outputConfidenceMasks: true,
      outputCategoryMask: false,
    },
  ).catch((e) => {
    model = undefined;
    throw e;
  });
  const task = await model;
  const result = task.segment(im);
  try {
    const m = result.confidenceMasks![0],
      values = m.getAsFloat32Array();
    const c = document.createElement("canvas");
    c.width = m.width;
    c.height = m.height;
    const ctx = c.getContext("2d")!,
      pixels = ctx.createImageData(m.width, m.height);
    let people = 0;
    for (let i = 0; i < values.length; i++) {
      if (values[i] > 0.55) people++;
      pixels.data[4 * i + 3] =
        255 * Math.min(1, Math.max(0, (values[i] - 0.24) / 0.54));
    }
    if (people < values.length * 0.006)
      throw Error(
        "Subjek belum terdeteksi. Coba foto lebih dekat atau pilih latar Asli.",
      );
    ctx.putImageData(pixels, 0, 0);
    if (masks.size >= 4) masks.delete(masks.keys().next().value!);
    masks.set(im.src, c);
    return c;
  } finally {
    result.close();
  }
}
