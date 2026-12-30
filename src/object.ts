import { InferenceSession, Tensor, env } from "onnxruntime-web/wasm";
import wasm from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
env.wasm.numThreads = 1;
env.wasm.wasmPaths = { wasm: new URL(wasm, location.href).href };
let session: Promise<InferenceSession> | undefined;
export async function objectMask(im: HTMLImageElement) {
  session ??= InferenceSession.create("/u2netp.onnx", {
    executionProviders: ["wasm"],
  }).catch((err) => {
    session = undefined;
    throw err;
  });
  const model = await session;
  const c = document.createElement("canvas");
  c.width = c.height = 320;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(im, 0, 0, 320, 320);
  const rgba = ctx.getImageData(0, 0, 320, 320);
  const len = 320 * 320,
    values = new Float32Array(len * 3);
  const mean = [0.485, 0.456, 0.406],
    std = [0.229, 0.224, 0.225];
  let peak = 1;
  for (let i = 0; i < len; i++)
    peak = Math.max(
      peak,
      rgba.data[i * 4],
      rgba.data[i * 4 + 1],
      rgba.data[i * 4 + 2],
    );
  for (let i = 0; i < len; i++)
    for (let j = 0; j < 3; j++)
      values[j * len + i] = (rgba.data[4 * i + j] / peak - mean[j]) / std[j];
  const result = await model.run(
    { [model.inputNames[0]]: new Tensor("float32", values, [1, 3, 320, 320]) },
    [model.outputNames[0]],
  );
  const output = result[model.outputNames[0]],
    pred = output.data as Float32Array;
  let low = 1,
    high = 0;
  for (const x of pred) {
    low = Math.min(low, x);
    high = Math.max(high, x);
  }
  if (high - low < 0.08)
    throw Error("Subjek tidak jelas. Coba foto dengan latar lebih sederhana.");
  for (let i = 0; i < len; i++)
    rgba.data[i * 4 + 3] = (255 * (pred[i] - low)) / (high - low);
  output.dispose();
  ctx.putImageData(rgba, 0, 0);
  return c;
}
