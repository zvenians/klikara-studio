import { useEffect, useState, useRef } from "react";
import { frames, filters, fx, backgrounds, backdropOrder } from "./styles";
import type { Preset, Shot } from "./data";
import { portrait, backgroundError } from "./paint";
import { Shuffle } from "lucide-react";
export function Cutout({
  photo,
  bg,
  filter,
}: {
  photo: Shot;
  bg: number;
  filter: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [note, report] = useState("");
  useEffect(() => {
    let valid = true;
    const c = canvas.current!.getContext("2d")!;
    c.clearRect(0, 0, 1080, 1080);
    report(bg ? "Menyiapkan latar…" : "");
    portrait(photo.src, bg)
      .then((im) => {
        if (valid) {
          c.drawImage(im, 0, 0);
          report("");
        }
      })
      .catch((e) => {
        if (valid) report(backgroundError(e));
      });
    return () => {
      valid = false;
    };
  }, [bg, photo.src]);
  return (
    <>
      <canvas
        aria-label="Foto yang sedang diedit"
        role="img"
        width={1080}
        height={1080}
        ref={canvas}
        style={{
          width: "100%",
          transform: "scale(" + photo.zoom + ")",
          transformOrigin: photo.x + "% " + photo.y + "%",
          filter: fx[filter],
        }}
      />
      {note && (
        <div role="status" className="prompt">
          {note}
        </div>
      )}
    </>
  );
}
const tabs = ["Bingkai", "Filter", "Latar"];
export function Looks({
  p,
  change,
  src,
  final = false,
}: {
  p: Preset;
  change: (v: Preset) => void;
  src?: string;
  final?: boolean;
}) {
  const [tab, choose] = useState(0),
    [group, category] = useState("Semua");
  const quantities = [1, 2, 3, 4],
    f = frames[p.frame];
  const names = [
    frames.map((x) => x.name),
    filters,
    backgrounds.map((x) => x.name),
  ][tab];
  const value = [p.frame, p.filter, p.bg ?? 0][tab];
  const groupOf = (i: number) =>
    tab === 0
      ? frames[i].n + " foto"
      : tab === 2
        ? backgrounds[i].category
        : "";
  const list = (tab === 2 ? backdropOrder : names.map((_, i) => i)).filter(
    (i) =>
      (!final || tab !== 0 || frames[i].n === f.n) &&
      (group === "Semua" ||
        (group === "Fandom"
          ? frames[i]?.category === "Fandom"
          : groupOf(i) === group)),
  );
  const ref = useRef<HTMLDivElement>(null);
  const groups =
    tab === 2
      ? ["Studio", "Polos", "Suasana", "Motif"]
      : tab === 0
        ? ["Fandom", ...(final ? [] : quantities.map((q) => q + " foto"))]
        : [];
  function pick(i: number) {
    change({ ...p, [["frame", "filter", "bg"][tab]]: i });
  }
  useEffect(() => {
    ref.current!.scrollTop = 0;
  }, [tab, group]);
  return (
    <div className="looks">
      <div className="looks-tabs">
        {tabs.map((name, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={i === tab}
            onClick={() => {
              choose(i);
              category("Semua");
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="line">
        <strong>
          {names[value]}
          {tab === 0 ? " · " + f.n + " foto" : ""}
        </strong>
        <button
          type="button"
          disabled={list.length < 2}
          onClick={() => {
            const rest = list.filter((i) => i !== value);
            pick(rest[Math.floor(Math.random() * rest.length)]);
            ref.current?.scrollTo(0, 0);
          }}
        >
          <Shuffle size={16} />
          Acak
        </button>
      </div>
      {groups.length > 0 && (
        <div className="groups">
          {["Semua", ...groups].map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={g === group}
              onClick={() => category(g)}
            >
              {g}
            </button>
          ))}
        </div>
      )}
      <div className="choices" ref={ref}>
        {list.map((i) => {
          const a = frames[i],
            b = backgrounds[i];
          return (
            <button
              key={i}
              type="button"
              aria-label={names[i] + (tab === 0 ? ", " + a.n + " foto" : "")}
              aria-pressed={value === i}
              onClick={() => pick(i)}
            >
              {tab === 0 ? (
                <span
                  className="swatch"
                  style={{
                    backgroundColor: a.bg,
                    backgroundImage: a.motif
                      ? 'url("' + a.motif + '")'
                      : undefined,
                    backgroundSize: 18,
                    gridTemplateColumns: "1fr ".repeat(a.cols),
                  }}
                >
                  {Array.from({ length: a.n }, (_, j) => (
                    <i
                      key={j}
                      style={{
                        backgroundColor: a.ink,
                        backgroundImage:
                          "url(/c" + ((i % 4) + j * 4) + ".webp)",
                        backgroundPosition: "center",
                        backgroundSize: "cover",
                      }}
                    />
                  ))}
                </span>
              ) : tab === 1 ? (
                <img
                  loading="lazy"
                  alt=""
                  src={src || "/f2.webp"}
                  style={{ filter: fx[i] }}
                />
              ) : (
                <span
                  className="scenery"
                  style={{
                    backgroundColor: b.color,
                    backgroundImage: b.image
                      ? "url(" + b.image + ")"
                      : b.pattern
                        ? 'url("' + b.pattern + '")'
                        : undefined,
                    backgroundSize: b.pattern ? 24 : "cover",
                  }}
                >
                  {!i && "Ø"}
                </span>
              )}
              <span>{names[i]}</span>
            </button>
          );
        })}
      </div>
      {tab === 0 && f.category === "Fandom" && (
        <p>Bingkai fan art. Nama tema ikut tercetak di atas foto.</p>
      )}
      {tab === 2 && (
        <p>
          Latar diterapkan setelah foto diambil. Pilih Asli untuk mengembalikan
          latar awal. Pemakaian pertama mengunduh alat pemisah subjek ke
          perangkat.
        </p>
      )}
      {tab === 0 && final && (
        <p>Untuk mengubah jumlah foto, kembali ke editor.</p>
      )}
    </div>
  );
}
