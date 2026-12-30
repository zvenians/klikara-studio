import { useState, useEffect, type RefObject } from "react";
import { canvas } from "./data";
export function useLight(
  video: RefObject<HTMLVideoElement | null>,
  running: boolean,
) {
  const [tip, set] = useState("");
  useEffect(() => {
    if (!running) return;
    const c = canvas(24);
    const id = setInterval(() => {
      const v = video.current;
      if (!v || v.readyState < 2) return;
      c.drawImage(v, 0, 0, 24, 24);
      const rgba = c.getImageData(4, 4, 16, 16).data;
      let mean = 0;
      for (let i = 0; i < rgba.length; i += 4)
        mean += 0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2];
      mean /= 256;
      set(
        mean < 46
          ? "Agak gelap. Coba hadap jendela."
          : mean > 222
            ? "Terlalu terang. Geser dari sumber cahaya."
            : "",
      );
    }, 1200);
    return () => clearInterval(id);
  }, [running, video]);
  return running ? tip : "";
}
