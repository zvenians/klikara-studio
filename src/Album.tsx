import { useState, useEffect } from "react";
import { db, download } from "./data";
import { Trash2, Download } from "lucide-react";
export default function Album() {
  const [list, set] = useState<number[]>([]),
    [err, error] = useState(""),
    [page, go] = useState(0),
    [items, load] = useState<string[]>([]),
    [active, mark] = useState<number[]>([]);
  async function refresh() {
    set(((await (await db()).getAllKeys("album")) as number[]).reverse());
  }
  useEffect(() => {
    refresh().catch(() => error("Penyimpanan browser tidak tersedia."));
  }, []);
  useEffect(() => {
    let alive = true;
    db()
      .then((d) =>
        Promise.all(
          list.slice(page * 6, page * 6 + 6).map((k) => d.get("album", k)),
        ),
      )
      .then((a) => {
        if (alive) load(a);
      })
      .catch(() => error("Album tidak bisa dibuka."));
    return () => {
      alive = false;
    };
  }, [page, list]);
  async function remove() {
    if (!confirm("Hapus " + active.length + " hasil dari browser ini?")) return;
    try {
      const tx = (await db()).transaction("album", "readwrite");
      active.forEach((k) => tx.store.delete(k));
      await tx.done;
      mark([]);
      go(0);
      await refresh();
    } catch {
      error("Gagal menghapus. Muat ulang album.");
    }
  }
  return (
    <section className="wrap">
      <div className="line">
        <h1>Album saya</h1>
        <a className="primary" href="/studio">
          Foto lagi
        </a>
      </div>
      <p role="status">
        {err ||
          (list.length
            ? list.length +
              " hasil di browser ini. Unduh sebelum membersihkan data situs."
            : "Album masih kosong. Pilih “Simpan ke album” setelah sesi foto.")}
      </p>
      {active.length > 0 && (
        <button onClick={remove}>
          <Trash2 />
          Hapus pilihan ({active.length})
        </button>
      )}
      <div className="catalog">
        {items.map((img, i) => {
          const k = list[page * 6 + i];
          return (
            <div key={k}>
              <a href={img} download={"klikara-" + k + ".png"}>
                <img alt="Unduh foto" src={img} />
              </a>
              <label>
                <input
                  type="checkbox"
                  checked={active.includes(k)}
                  onChange={(e) =>
                    mark(
                      e.target.checked
                        ? [...active, k]
                        : active.filter((v) => v !== k),
                    )
                  }
                />
                {new Date(k).toLocaleDateString("id-ID")}
              </label>
              <button onClick={() => download(img, "klikara-" + k + ".png")}>
                <Download />
                Unduh
              </button>
            </div>
          );
        })}
      </div>
      {page > 0 && <button onClick={() => go(page - 1)}>Sebelumnya</button>}
      {list.length > (page + 1) * 6 && (
        <button onClick={() => go(page + 1)}>Berikutnya</button>
      )}
    </section>
  );
}
