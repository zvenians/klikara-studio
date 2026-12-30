import { useEffect, useState } from "react";
import { backgrounds } from "./styles";
import { db, download, file, filters, frames, invite, valid } from "./data";
import {
  commit,
  derive,
  salt,
  unseal,
  type Vault,
  type EventItem,
  type Contents,
} from "./vault";
import QRCode from "qrcode";
import { Lock, Plus } from "lucide-react";
const empty: Contents = { events: [], log: [] };
const fresh = () => ({
  id: crypto.randomUUID() as string,
  name: "",
  frame: 0,
  filter: 0,
  date: new Date().toLocaleDateString("sv-SE"),
});
export default function Acara() {
  const [v, record] = useState<Vault | null>(),
    [key, unlock] = useState<CryptoKey>(),
    [data, load] = useState(empty),
    [msg, tell] = useState(""),
    [busy, wait] = useState(false),
    [edit, set] = useState<EventItem | null>(null),
    [qr, open] = useState(""),
    [image, show] = useState(""),
    [q, search] = useState(""),
    [page, go] = useState(0),
    [ids, check] = useState<string[]>([]),
    [filter, pick] = useState(-1),
    [backup, restore] = useState<Vault>();
  useEffect(() => {
    db()
      .then((d) => d.get("vault", "owner"))
      .then((x) => record(x || null))
      .catch(() => tell("Perlu akses penyimpanan browser."));
  }, []);
  useEffect(() => {
    if (!key) return;
    let id: number;
    const reset = () => {
      clearTimeout(id);
      id = window.setTimeout(() => location.reload(), 900000);
    };
    reset();
    window.addEventListener("keydown", reset);
    window.addEventListener("pointerdown", reset);
    return () => {
      clearTimeout(id);
      window.removeEventListener("keydown", reset);
      window.removeEventListener("pointerdown", reset);
    };
  }, [key]);
  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    wait(true);
    tell("");
    const form = new FormData(e.currentTarget),
      pass = String(form.get("pass"));
    try {
      const source = backup || v;
      if (!source && pass !== form.get("again")) {
        tell("Kata sandi tidak sama.");
        return;
      }
      const s = source?.salt || salt(),
        k = await derive(pass, s),
        d = source ? await unseal(source, k) : empty;
      if (
        backup &&
        v &&
        !confirm("Ganti seluruh data acara lokal dengan cadangan?")
      )
        return;
      record(
        !source || backup ? await commit(k, s, d, v || undefined) : source,
      );
      load(d);
      unlock(k);
      restore(undefined);
    } catch {
      tell("Periksa kata sandi, cadangan, dan penyimpanan browser.");
      await new Promise((r) => setTimeout(r, 1300));
    } finally {
      wait(false);
    }
  }
  async function save(events: EventItem[], action: string) {
    wait(true);
    try {
      const d = {
        events,
        log: [
          new Date().toLocaleString("id-ID") + " · " + action,
          ...data.log,
        ].slice(0, 100),
      };
      record(await commit(key!, v!.salt, d, v!));
      load(d);
      set(null);
      check([]);
      go(0);
      open("");
      tell(action);
    } catch {
      tell(
        "Gagal menyimpan. Periksa kapasitas atau muat ulang jika tab lain mengubah data.",
      );
    } finally {
      wait(false);
    }
  }
  const rows = data.events.filter(
    (a) =>
      a.name.toLowerCase().includes(q.toLowerCase()) &&
      (filter < 0 || a.frame === filter),
  );
  async function share(a: EventItem) {
    try {
      const url = invite(a);
      show(await QRCode.toDataURL(url, { width: 512 }));
      open(url);
    } catch {
      tell("QR gagal dibuat.");
    }
  }
  return (
    <section className="wrap narrow">
      <div className="line">
        <h1>Ruang acara</h1>
        {key && (
          <button onClick={() => location.reload()}>
            <Lock />
            Kunci
          </button>
        )}
      </div>
      <p role="status">{msg}</p>
      {!key ? (
        <>
          <p>
            Siapkan nama dan gaya cetakan untuk tamu. Bagikan lewat QR tanpa
            mengumpulkan foto mereka. Daftar acara terenkripsi dan hanya
            tersedia di browser ini.
          </p>
          {v !== undefined && (
            <form onSubmit={login}>
              <h2>
                {backup
                  ? "Pulihkan cadangan"
                  : v
                    ? "Buka panel"
                    : "Buat panel di perangkat ini"}
              </h2>
              <label>
                Kata sandi (minimal 12 karakter)
                <input
                  type="password"
                  name="pass"
                  minLength={12}
                  maxLength={128}
                  required
                  autoComplete={
                    v || backup ? "current-password" : "new-password"
                  }
                />
              </label>
              {!v && !backup && (
                <label>
                  Ulangi kata sandi
                  <input
                    name="again"
                    type="password"
                    required
                    autoComplete="new-password"
                  />
                </label>
              )}
              <button className="primary" disabled={busy}>
                <Lock />
                {busy
                  ? "Memproses…"
                  : backup
                    ? "Pulihkan"
                    : v
                      ? "Masuk"
                      : "Buat panel"}
              </button>
              <p>
                Simpan kata sandi di pengelola sandi. Jika hilang, isi panel
                tidak bisa dipulihkan. Panel terkunci setelah 15 menit tanpa
                aktivitas.
              </p>
            </form>
          )}
          <label>
            Pulihkan dari cadangan JSON
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                try {
                  const f = e.target.files?.[0];
                  if (!f || f.size > 5000000 || !f.name.endsWith(".json"))
                    throw Error();
                  const x = JSON.parse(await f.text());
                  if (
                    x.version !== 1 ||
                    !Array.isArray(x.body) ||
                    x.salt?.length !== 16
                  )
                    throw Error();
                  restore(x);
                  tell("Masukkan kata sandi cadangan.");
                } catch {
                  restore(undefined);
                  tell("File cadangan tidak valid.");
                }
              }}
            />
          </label>
          {backup && <button onClick={() => location.reload()}>Batal</button>}
        </>
      ) : (
        <>
          <div className="line">
            <h2>{data.events.length} acara</h2>
            <button
              className="primary"
              onClick={() => {
                set(fresh());
                open("");
              }}
            >
              <Plus />
              Buat acara
            </button>
          </div>
          {edit ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const a = { ...edit, name: edit.name.trim() };
                if (!valid(a)) {
                  tell("Periksa nama acara.");
                  return;
                }
                save(
                  [a, ...data.events.filter((x) => x.id !== a.id)],
                  "Tersimpan · " + a.name,
                );
                search("");
                pick(-1);
              }}
            >
              <label>
                Nama di cetakan
                <input
                  required
                  maxLength={32}
                  value={edit.name}
                  onChange={(e) => set({ ...edit, name: e.target.value })}
                />
              </label>
              <label>
                Tanggal acara
                <input
                  type="date"
                  required
                  value={edit.date}
                  onChange={(e) => set({ ...edit, date: e.target.value })}
                />
              </label>
              <label>
                Bingkai
                <select
                  value={edit.frame}
                  onChange={(e) => set({ ...edit, frame: +e.target.value })}
                >
                  {frames.map((x, i) => (
                    <option key={x.name} value={i}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Filter
                <select
                  value={edit.filter}
                  onChange={(e) => set({ ...edit, filter: +e.target.value })}
                >
                  {filters.map((x, i) => (
                    <option key={x} value={i}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Latar
                <select
                  value={edit.bg ?? 0}
                  onChange={(e) => set({ ...edit, bg: +e.target.value })}
                >
                  {backgrounds.map((b, i) => (
                    <option key={i} value={i}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
              <button disabled={busy} className="primary">
                Simpan
              </button>
              <button type="button" onClick={() => set(null)}>
                Batal
              </button>
            </form>
          ) : (
            <>
              {qr && (
                <article>
                  <h2>QR untuk tamu</h2>
                  <img width="240" src={image} alt="QR untuk membuka studio" />
                  <div className="controls">
                    <button onClick={() => download(image, "klikara-qr.png")}>
                      Unduh QR
                    </button>
                    <button
                      onClick={() =>
                        navigator.clipboard
                          .writeText(qr)
                          .then(() => tell("Tautan tersalin."))
                          .catch(() => tell("Salin dari tautan Buka studio."))
                      }
                    >
                      Salin tautan
                    </button>
                    <a href={qr}>Buka studio</a>
                  </div>
                  <p>
                    Tautan berisi salinan pengaturan saat dibuat. Mengedit atau
                    menghapus acara tidak mengubah QR yang sudah dibagikan.
                  </p>
                </article>
              )}
              <label>
                Cari acara
                <input
                  type="search"
                  value={q}
                  onChange={(e) => {
                    search(e.target.value);
                    go(0);
                  }}
                />
              </label>
              <label>
                Filter bingkai
                <select
                  value={filter}
                  onChange={(e) => {
                    pick(+e.target.value);
                    go(0);
                  }}
                >
                  <option value="-1">Semua</option>
                  {frames.map((f, i) => (
                    <option key={i} value={i}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
              {!rows.length && <p>Tidak ada acara untuk ditampilkan.</p>}
              {rows.slice(page * 5, page * 5 + 5).map((a) => (
                <article className="line" key={a.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={ids.includes(a.id)}
                      onChange={(e) =>
                        check(
                          e.target.checked
                            ? [...ids, a.id]
                            : ids.filter((id) => id !== a.id),
                        )
                      }
                    />
                    {a.name} · {a.date} · {frames[a.frame].name}
                  </label>
                  <div>
                    <button
                      onClick={() => {
                        share(a);
                        window.scrollTo(0, 0);
                      }}
                    >
                      Bagikan QR
                    </button>
                    <button
                      onClick={() => {
                        set(a);
                        window.scrollTo(0, 0);
                      }}
                    >
                      Edit
                    </button>
                  </div>
                </article>
              ))}
              {page > 0 && (
                <button onClick={() => go(page - 1)}>Sebelumnya</button>
              )}
              {rows.length > (page + 1) * 5 && (
                <button onClick={() => go(page + 1)}>Berikutnya</button>
              )}
              {!!ids.length && (
                <button
                  disabled={busy}
                  onClick={() =>
                    confirm("Hapus " + ids.length + " acara?") &&
                    save(
                      data.events.filter((a) => !ids.includes(a.id)),
                      "Dihapus · " + ids.length + " acara",
                    )
                  }
                >
                  Hapus pilihan ({ids.length})
                </button>
              )}
              <article>
                <h2>Cadangan dan aktivitas</h2>
                <button
                  onClick={() =>
                    file(
                      new Blob([JSON.stringify(v)], {
                        type: "application/json",
                      }),
                      "klikara-backup.json",
                    )
                  }
                >
                  Unduh cadangan terenkripsi
                </button>
                {data.log.map((s, i) => (
                  <p key={i}>{s}</p>
                ))}
              </article>
            </>
          )}
        </>
      )}
    </section>
  );
}
