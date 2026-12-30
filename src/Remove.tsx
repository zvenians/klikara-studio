import { useState, useEffect, useRef } from "react";
import { canvas, decode, download } from "./data";
import { image } from "./paint";
import { Download, ImagePlus, Undo2, Scissors } from "lucide-react";
type Stroke = { size: number; erase: boolean; points: [number, number][] };
export default function Remove({
  source,
  exit,
}: {
  source?: string;
  exit?: () => void;
}) {
  const [src, set] = useState(source || ""),
    [mode, switchMode] = useState(source ? "Orang" : "Benda"),
    [message, tell] = useState(""),
    [busy, wait] = useState(false),
    [threshold, shrink] = useState(50),
    [soft, feather] = useState(24),
    [brush, size] = useState(28),
    [tool, useTool] = useState("Lihat"),
    [view, look] = useState(0),
    [base, store] = useState<{
      im: HTMLImageElement;
      mask: HTMLCanvasElement;
    }>(),
    [history, remember] = useState<Stroke[]>([]);
  const output = useRef<HTMLCanvasElement>(null),
    input = useRef<HTMLInputElement>(null),
    drawing = useRef<Stroke | null>(null);
  useEffect(() => {
    if (!src) return;
    let valid = true;
    wait(true);
    store(undefined);
    remember([]);
    useTool("Lihat");
    tell("Memisahkan subjek di perangkatmu…");
    async function run() {
      const im = await image(src);
      const mask =
        mode === "Orang"
          ? await (await import("./portrait")).mask(im)
          : await (await import("./object")).objectMask(im);
      if (valid) {
        store({ im, mask });
        tell("");
      }
    }
    run()
      .catch((e) => {
        if (valid)
          tell(
            e.message?.startsWith("Subjek")
              ? e.message
              : "Gagal memisahkan subjek. Periksa koneksi dan coba mode lain.",
          );
      })
      .finally(() => {
        if (valid) wait(false);
      });
    return () => {
      valid = false;
    };
  }, [src, mode]);
  function paint(ctx: CanvasRenderingContext2D, line: Stroke) {
    if (!base) return;
    ctx.save();
    ctx.globalCompositeOperation = line.erase
      ? "destination-out"
      : "source-over";
    ctx.strokeStyle = ctx.createPattern(base.im, "no-repeat")!;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = line.size;
    ctx.beginPath();
    const [x, y] = line.points[0];
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y);
    for (const pt of line.points) ctx.lineTo(...pt);
    ctx.stroke();
    ctx.restore();
  }
  useEffect(() => {
    if (!base || !output.current) return;
    const { im, mask } = base;
    const c = output.current;
    c.width = im.width;
    c.height = im.height;
    const ctx = c.getContext("2d")!;
    const a = canvas(mask.width, mask.height);
    a.drawImage(mask, 0, 0);
    const m = a.getImageData(0, 0, mask.width, mask.height);
    for (let i = 3; i < m.data.length; i += 4) {
      const t = Math.max(
        0,
        Math.min(1, (m.data[i] / 255 - threshold / 100) / (soft / 100) + 0.5),
      );
      m.data[i] = 255 * t * t * (3 - 2 * t);
    }
    a.putImageData(m, 0, 0);
    ctx.drawImage(im, 0, 0);
    ctx.globalCompositeOperation = "destination-in";
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(a.canvas, 0, 0, c.width, c.height);
    ctx.globalCompositeOperation = "source-over";
    for (const line of history) paint(ctx, line);
  }, [base, history, threshold, soft]);
  function drag(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || tool === "Lihat") return;
    const c = e.currentTarget,
      r = c.getBoundingClientRect();
    const point: [number, number] = [
      ((e.clientX - r.left) * c.width) / r.width,
      ((e.clientY - r.top) * c.height) / r.height,
    ];
    const last = drawing.current.points.at(-1);
    drawing.current.points.push(point);
    paint(c.getContext("2d")!, {
      ...drawing.current,
      points: last ? [last, point] : [point],
    });
  }
  function finish() {
    if (drawing.current) {
      const line = drawing.current;
      drawing.current = null;
      remember((old) => [...old, line]);
    }
  }
  async function load(file?: File) {
    if (!file) return;
    wait(true);
    try {
      const im = await decode(file);
      try {
        const k = Math.min(1, 2560 / Math.max(im.width, im.height)),
          c = canvas(
            Math.max(1, Math.round(k * im.width)),
            Math.max(1, Math.round(k * im.height)),
          );
        c.drawImage(im, 0, 0, c.canvas.width, c.canvas.height);
        tell("");
        set(c.canvas.toDataURL("image/png"));
        shrink(50);
        feather(24);
        remember([]);
      } finally {
        im.close();
      }
    } catch {
      tell("Pilih JPG, PNG, atau WebP yang valid hingga 10 MB dan 32 MP.");
    } finally {
      wait(false);
    }
  }
  return (
    <section className="wrap studio remover">
      <div className="line">
        <h1>Hapus latar</h1>
        {exit && <button onClick={exit}>Kembali ke studio</button>}
      </div>
      <p>
        Pilih subjek yang ingin disimpan. Kotak abu-abu menunjukkan bagian
        transparan.
      </p>
      <div className="work">
        <div>
          <div className={"cut stage" + view}>
            {base ? (
              <canvas
                ref={output}
                aria-label="Pratinjau PNG transparan"
                style={{
                  touchAction: tool === "Lihat" ? "auto" : "none",
                  cursor: tool === "Lihat" ? "default" : "crosshair",
                }}
                onPointerDown={(e) => {
                  if (tool === "Lihat" || !e.isPrimary) return;
                  const c = e.currentTarget;
                  c.setPointerCapture(e.pointerId);
                  drawing.current = {
                    size: (brush * c.width) / c.getBoundingClientRect().width,
                    erase: tool === "Hapus",
                    points: [],
                  };
                  drag(e);
                }}
                onPointerMove={(e) => {
                  if (e.isPrimary) drag(e);
                }}
                onPointerUp={finish}
                onPointerCancel={finish}
                onLostPointerCapture={finish}
              />
            ) : busy ? (
              <span>Memproses foto…</span>
            ) : !source ? (
              <button
                className="primary"
                onClick={() => input.current?.click()}
              >
                <ImagePlus />
                Pilih foto
              </button>
            ) : (
              <span>Coba mode lain</span>
            )}
          </div>
          <p role="status">{message}</p>
          {base && (
            <div className="controls">
              {["Transparan", "Putih", "Hitam"].map((v, i) => (
                <button
                  key={i}
                  aria-pressed={view === i}
                  onClick={() => look(i)}
                >
                  {v}
                </button>
              ))}
            </div>
          )}
        </div>
        <fieldset disabled={busy}>
          <h2>Subjek utama</h2>
          <div className="groups">
            {["Orang", "Benda"].map((m) => (
              <button
                aria-pressed={m === mode}
                key={m}
                onClick={() => {
                  if (
                    !history.length ||
                    m === mode ||
                    confirm("Ganti mode dan hapus koreksi kuas?")
                  )
                    switchMode(m);
                }}
              >
                {m}
              </button>
            ))}
          </div>
          {!source && (
            <>
              <input
                type="file"
                hidden
                accept="image/jpeg,image/png,image/webp"
                ref={input}
                onChange={(e) => {
                  load(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {src && (
                <button onClick={() => input.current?.click()}>
                  Pilih foto lain
                </button>
              )}
            </>
          )}
          {base ? (
            <>
              <h2>Rapikan tepi</h2>
              <label>
                Batas objek
                <input
                  type="range"
                  min={20}
                  max={80}
                  value={threshold}
                  onChange={(e) => shrink(+e.target.value)}
                />
              </label>
              <label>
                Kehalusan
                <input
                  type="range"
                  min={3}
                  max={40}
                  value={soft}
                  onChange={(e) => feather(+e.target.value)}
                />
              </label>
              <div className="groups">
                {["Lihat", "Hapus", "Pulihkan"].map((t) => (
                  <button
                    key={t}
                    onClick={() => useTool(t)}
                    aria-pressed={tool === t}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {tool !== "Lihat" && (
                <label>
                  Ukuran kuas
                  <input
                    type="range"
                    min={3}
                    max={100}
                    value={brush}
                    onChange={(e) => size(+e.target.value)}
                  />
                </label>
              )}
              <button
                disabled={!history.length}
                onClick={() => remember(history.slice(0, -1))}
              >
                <Undo2 />
                Urungkan kuas
              </button>
              <button
                className="primary"
                onClick={() =>
                  download(
                    output.current!.toDataURL("image/png"),
                    "klikara-transparan.png",
                  )
                }
              >
                <Download />
                Unduh PNG transparan
              </button>
              <p>
                {base.im.width} × {base.im.height} piksel. Warna pratinjau tidak
                ikut tersimpan.
              </p>
            </>
          ) : (
            <p>
              <Scissors size={16} /> Pemisahan berjalan otomatis di browser.
              Saat pertama digunakan, perangkat mengunduh model. Pilih foto
              dengan satu subjek yang jelas.
            </p>
          )}
        </fieldset>
      </div>
    </section>
  );
}
