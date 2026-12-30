import { useLight } from "./light";
import { useState, useEffect, useRef } from "react";
import {
  Camera,
  ImagePlus,
  FlipHorizontal,
  SwitchCamera,
  Download,
  Bookmark,
  Share2,
  RotateCcw,
  ArrowLeftRight,
  Grid2x2,
} from "lucide-react";
import {
  frames,
  filters,
  poses,
  fromHash,
  shot,
  read,
  render,
  db,
  square,
  download,
  fx,
  type Shot,
} from "./data";
const params = new URLSearchParams(location.search),
  guest = fromHash();
const defaultFrame = Number(params.get("frame"));
const initial = guest || {
  frame: frames[defaultFrame] ? defaultFrame : 0,
  filter: 0,
  name: "",
};
const gallery = params.has("galeri");
export default function Studio() {
  const [p, set] = useState(initial),
    [shots, update] = useState<(Shot | null)[]>([null, null, null, null]),
    [pos, select] = useState(0),
    [ready, enable] = useState(false),
    [flip, mirror] = useState(true),
    [grid, toggle] = useState(false),
    [time, timer] = useState(3),
    [left, count] = useState(0),
    [msg, tell] = useState(""),
    [busy, wait] = useState(false),
    [date, stamp] = useState(true),
    [format, size] = useState("Strip"),
    [result, show] = useState(""),
    [pose, roll] = useState(Math.floor(Math.random() * poses.length)),
    [preview, peek] = useState(false),
    [auto, series] = useState(false),
    [facing, turn] = useState("user"),
    [ghost, overlay] = useState(false);
  const video = useRef<HTMLVideoElement>(null),
    input = useRef<HTMLInputElement>(null),
    stream = useRef<MediaStream | null>(null),
    token = useRef(0);
  const tip = useLight(video, ready);
  const f = frames[p.frame],
    t = shots[pos],
    full = shots.slice(0, f.n).every(Boolean);
  function stop() {
    token.current++;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    enable(false);
    count(0);
    wait(false);
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  useEffect(() => {
    let ok = true;
    show("");
    if (full && preview)
      render(shots.slice(0, f.n) as Shot[], p, date, format)
        .then((c) => {
          if (ok) show(c.toDataURL("image/png"));
        })
        .catch(() =>
          tell("Hasil gagal dibuat. Kurangi ukuran foto lalu coba lagi."),
        );
    return () => {
      ok = false;
    };
  }, [p, date, format, full, preview, shots, f.n]);
  async function start(mode: string) {
    stop();
    tell("");
    wait(true);
    const id = token.current;
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      if (id !== token.current) {
        s.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = s;
      video.current!.srcObject = s;
      await video.current!.play();
      if (id === token.current) {
        enable(true);
        turn(mode);
        mirror(mode === "user");
        wait(false);
      }
    } catch {
      if (id === token.current) {
        stop();
        tell(
          "Kamera belum bisa dibuka. Periksa izin kamera atau pilih dari galeri.",
        );
      }
    }
  }
  function insert(list: Shot[], at = pos, source = shots) {
    const a = [...source];
    list.forEach((item, i) => (a[at + i] = item));
    update(a);
    const next = a.slice(0, f.n).findIndex((x) => !x);
    select(next < 0 ? at : next);
    return a;
  }
  async function capture() {
    wait(true);
    tell("");
    const id = token.current;
    let a = shots;
    try {
      for (const k of [
        pos,
        ...(auto
          ? shots.slice(0, f.n).flatMap((s, i) => (!s && i !== pos ? [i] : []))
          : []),
      ]) {
        select(k);
        for (let n = auto ? Math.max(time, 2) : time; n > 0; n--) {
          count(n);
          await new Promise((r) => setTimeout(r, 1000));
          if (id !== token.current) return;
        }
        count(0);
        a = insert([shot(square(video.current!, flip))], k, a);
        roll((x) => (x + 1) % poses.length);
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          video.current!.animate([{ opacity: 0 }, { opacity: 1 }], 300);
      }
      if (a.slice(0, f.n).every(Boolean)) stop();
    } catch {
      tell("Gagal memotret. Aktifkan ulang kamera.");
      stop();
    } finally {
      if (id === token.current) wait(false);
    }
  }
  async function upload(files: File[]) {
    if (!files.length) return;
    stop();
    tell("");
    if (files.length > f.n - pos) {
      tell("Pilih maksimal " + (f.n - pos) + " foto dari posisi ini.");
      return;
    }
    if (
      shots.slice(pos, pos + files.length).some(Boolean) &&
      !confirm("Ganti foto yang sudah terisi?")
    )
      return;
    wait(true);
    const id = token.current;
    try {
      const next = [];
      for (const file of files) next.push(shot(await read(file)));
      if (id === token.current) insert(next);
    } catch {
      tell(
        "Gunakan JPG, PNG atau WebP yang valid, maksimal 10 MB dan 32 MP per foto.",
      );
    } finally {
      if (id === token.current) wait(false);
    }
  }
  async function save() {
    try {
      await (await db()).put("album", result, Date.now());
      tell("Tersimpan di Album saya.");
    } catch {
      tell("Penyimpanan tidak tersedia. Unduh PNG untuk menyimpan.");
    }
  }
  async function share() {
    try {
      const file = new File(
        [Uint8Array.from(atob(result.split(",")[1]), (c) => c.charCodeAt(0))],
        "klikara.png",
        { type: "image/png" },
      );
      if (!navigator.canShare?.({ files: [file] })) throw Error();
      await navigator.share({ files: [file] });
    } catch {
      tell("Belum dibagikan. Kamu bisa mengunduh PNG dulu.");
    }
  }
  function reset() {
    if (confirm("Hapus semua foto di sesi ini?")) location.reload();
  }
  return (
    <section className="wrap studio">
      <div className="line">
        <h1>{guest ? guest.name : "Studio foto"}</h1>
        <button onClick={reset}>
          <RotateCcw size={17} />
          Sesi baru
        </button>
      </div>
      <div className="work">
        <div>
          {preview ? (
            <div className="preview">
              {result ? (
                <img alt="Hasil susunan foto" src={result} />
              ) : (
                <span>Menyusun foto…</span>
              )}
            </div>
          ) : (
            <>
              <div className="screen">
                <video
                  ref={video}
                  playsInline
                  muted
                  hidden={!ready}
                  style={{
                    transform: flip ? "scaleX(-1)" : "",
                    filter: fx[p.filter],
                  }}
                />
                {ready && ghost && pos > 0 && shots[pos - 1] && (
                  <img className="ghost" src={shots[pos - 1]!.src} alt="" />
                )}
                {ready && grid && <div className="grid" />}
                {ready && <div className="prompt">{poses[pose]}</div>}
                {left > 0 && <b role="status">{left}</b>}
                {!ready &&
                  (t ? (
                    <img
                      src={t.src}
                      alt={"Foto " + (pos + 1)}
                      style={{
                        transform: "scale(" + t.zoom + ")",
                        transformOrigin: t.x + "% " + t.y + "%",
                        filter: fx[p.filter],
                      }}
                    />
                  ) : (
                    <div className="start">
                      {busy ? (
                        "Sebentar…"
                      ) : (
                        <>
                          <span>
                            Foto {pos + 1} dari {f.n}
                          </span>
                          <button
                            className="primary"
                            onClick={() =>
                              gallery ? input.current?.click() : start(facing)
                            }
                          >
                            {gallery ? (
                              <>
                                <ImagePlus />
                                Pilih dari galeri
                              </>
                            ) : (
                              <>
                                <Camera />
                                Aktifkan kamera
                              </>
                            )}
                          </button>
                          <p>
                            {gallery
                              ? "JPG, PNG atau WebP hingga 10 MB"
                              : "Klikara hanya meminta izin kamera."}
                          </p>
                        </>
                      )}
                    </div>
                  ))}
              </div>
              <div className="controls">
                {ready ? (
                  <>
                    <button
                      aria-label="Cermin"
                      aria-pressed={flip}
                      disabled={busy}
                      onClick={() => mirror(!flip)}
                    >
                      <FlipHorizontal />
                    </button>
                    <button
                      aria-label="Garis bantu"
                      aria-pressed={grid}
                      onClick={() => toggle(!grid)}
                    >
                      <Grid2x2 />
                    </button>
                    <button
                      className="primary"
                      disabled={busy}
                      onClick={capture}
                    >
                      <Camera />
                      Jepret
                    </button>
                    <button
                      aria-label="Balik kamera"
                      disabled={busy}
                      onClick={() =>
                        start(facing === "user" ? "environment" : "user")
                      }
                    >
                      <SwitchCamera />
                    </button>
                  </>
                ) : (
                  <>
                    {(gallery || t) && (
                      <button disabled={busy} onClick={() => start(facing)}>
                        <Camera />
                        Kamera
                      </button>
                    )}
                    {(!gallery || t) && (
                      <button
                        disabled={busy}
                        onClick={() => input.current?.click()}
                      >
                        <ImagePlus />
                        Pilih dari galeri
                      </button>
                    )}
                  </>
                )}
                {(ready || busy) && <button onClick={stop}>Batalkan</button>}
                <input
                  ref={input}
                  type="file"
                  hidden
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    upload(Array.from(e.target.files || []));
                    e.target.value = "";
                  }}
                />
              </div>
              <div className="slots">
                {shots.slice(0, f.n).map((s, i) => (
                  <button
                    key={i}
                    aria-pressed={i === pos}
                    aria-label={"Foto " + (i + 1)}
                    disabled={busy}
                    onClick={() => {
                      stop();
                      select(i);
                      tell("");
                    }}
                  >
                    {s ? <img src={s.src} alt="" /> : i + 1}
                  </button>
                ))}
              </div>
            </>
          )}
          <p role="status">{msg || tip}</p>
        </div>
        <fieldset disabled={busy}>
          {preview ? (
            <>
              <h2>Siap dibawa pulang</h2>
              <label>
                Ukuran hasil
                <select value={format} onChange={(e) => size(e.target.value)}>
                  {["Strip", "Story", "4R"].map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <p>
                {format === "4R"
                  ? "1200 × 1800 piksel untuk kertas 4R."
                  : format === "Story"
                    ? "1080 × 1920 piksel untuk Story."
                    : "PNG dengan proporsi bingkai asli."}
              </p>
              <button
                className="primary"
                disabled={!result}
                onClick={() =>
                  download(result, "klikara-" + Date.now() + ".png")
                }
              >
                <Download />
                Unduh PNG
              </button>
              {!guest && (
                <button disabled={!result} onClick={save}>
                  <Bookmark />
                  Simpan ke album
                </button>
              )}
              {navigator.share !== undefined && (
                <button disabled={!result} onClick={share}>
                  <Share2 />
                  Bagikan
                </button>
              )}
              <button
                onClick={() => {
                  peek(false);
                  tell("");
                }}
              >
                Kembali mengedit
              </button>
              {guest && <button onClick={reset}>Selesai dan hapus sesi</button>}
            </>
          ) : (
            <>
              {full && (
                <button
                  className="primary"
                  onClick={() => {
                    stop();
                    peek(true);
                    tell("");
                    window.scrollTo(0, 0);
                  }}
                >
                  Lihat hasil
                </button>
              )}
              {t && !ready && (
                <>
                  <h2>Atur foto {pos + 1}</h2>
                  {(["zoom", "x", "y"] as const).map((key, i) => (
                    <label key={key}>
                      {["Perbesar", "Geser horizontal", "Geser vertikal"][i]}
                      <input
                        type="range"
                        min={i ? 0 : 1}
                        max={i ? 100 : 2.5}
                        step={i ? 1 : 0.05}
                        value={t[key]}
                        disabled={!!i && t.zoom === 1}
                        onChange={(e) =>
                          update(
                            shots.map((s, j) =>
                              j === pos ? { ...t, [key]: +e.target.value } : s,
                            ),
                          )
                        }
                      />
                    </label>
                  ))}
                  {f.n > 1 && (
                    <button
                      onClick={() => {
                        const a = [...shots],
                          j = (pos + 1) % f.n;
                        [a[pos], a[j]] = [a[j], a[pos]];
                        update(a);
                        select(j);
                      }}
                    >
                      <ArrowLeftRight />
                      Tukar dengan foto {((pos + 1) % f.n) + 1}
                    </button>
                  )}
                </>
              )}
              <h2>Pengaturan</h2>
              <label>
                Bingkai
                <select
                  value={p.frame}
                  onChange={(e) => {
                    set({ ...p, frame: +e.target.value });
                    select(0);
                  }}
                >
                  {frames.map((a, i) => (
                    <option key={i} value={i}>
                      {a.name} · {a.n} foto
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Teks cetakan
                <input
                  value={p.name}
                  placeholder="Klikara"
                  maxLength={32}
                  onChange={(e) => set({ ...p, name: e.target.value })}
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={date}
                  onChange={() => stamp(!date)}
                />
                Cantumkan tanggal
              </label>
              <label>
                Filter
                <select
                  value={p.filter}
                  onChange={(e) => set({ ...p, filter: +e.target.value })}
                >
                  {filters.map((x, i) => (
                    <option key={x} value={i}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Timer
                <select value={time} onChange={(e) => timer(+e.target.value)}>
                  {[0, 3, 5, 10].map((n) => (
                    <option key={n} value={n}>
                      {n ? n + " detik" : "Langsung"}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={auto}
                  onChange={() => series(!auto)}
                />
                Isi semua pose otomatis (minimal 2 detik)
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={ghost}
                  onChange={() => overlay(!ghost)}
                />
                Bayangan pose sebelumnya
              </label>
              <p>
                Pilih nomor untuk mengganti foto. Bayangan membantu menyamakan
                posisi tanpa ikut tercetak.
              </p>
            </>
          )}
        </fieldset>
      </div>
    </section>
  );
}
