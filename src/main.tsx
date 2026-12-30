import { useState, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  Camera,
  Images,
  Menu,
  X,
  Shuffle,
  LockKeyhole,
  ArrowUpRight,
  ImagePlus,
  Heart,
  Search,
  Check,
} from "lucide-react";
import { frames, poses } from "./data";
import "./style.css";
const Remove = lazy(() => import("./Remove"));
const Studio = lazy(() => import("./Studio")),
  Acara = lazy(() => import("./Acara")),
  Album = lazy(() => import("./Album"));
const here = location.pathname.replace(/\.html$/, "").replace(/\/$/, "");
const links = [
  ["/bingkai", "Bingkai"],
  ["/hapus-latar", "Hapus latar"],
  ["/acara", "Untuk acara"],
  ["/bantuan", "Bantuan"],
  ["/album", "Album saya"],
];
function Logo() {
  return (
    <a className="logo" href="/">
      <img src="/icon.svg" alt="" width="38" height="38" />
      Klikara
    </a>
  );
}
function Header() {
  const [open, set] = useState(false);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <Logo />
      <nav className={open ? "open" : ""}>
        {links.map(([url, title]) => (
          <a
            href={url}
            key={url}
            aria-current={here === url ? "page" : undefined}
          >
            {title === "Album saya" && <Images size={18} />}
            {title}
          </a>
        ))}
      </nav>
      <button
        aria-label="Menu"
        aria-expanded={open}
        className="menu"
        onClick={() => set(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
function Strip({ id, side = 0 }: { id: number; side?: number }) {
  const f = frames[id],
    a = side === 1 ? 0 : side === 2 ? 1 : (id + 2) % 3;
  return (
    <div
      className={"paper p" + (f.cols === 2 ? 3 : [0, 4, 5, 0, 2][f.n])}
      style={{
        backgroundColor: f.bg,
        color: f.ink,
        backgroundImage: f.motif ? 'url("' + f.motif + '")' : undefined,
        backgroundSize: 9,
      }}
    >
      <div style={{ gridTemplateColumns: "1fr ".repeat(f.cols) }}>
        {Array.from({ length: f.n }, (_, i) => (
          <img
            width="408"
            height="408"
            fetchPriority={side ? "high" : "auto"}
            loading={side ? "eager" : "lazy"}
            key={i}
            alt={
              i
                ? ""
                : !side
                  ? "Contoh cetakan " + f.name
                  : [
                      "Dua sahabat berpose di depan tirai biru",
                      "Pasangan berfoto hitam putih",
                      "Potret dengan kupluk merah",
                    ][a]
            }
            srcSet={
              side
                ? "/t" +
                  (a + i * 3) +
                  ".webp 210w, /f" +
                  (a + i * 3) +
                  ".webp 408w"
                : undefined
            }
            sizes={side ? "(max-width:760px) 20vw, 15vw" : undefined}
            src={
              side
                ? "/f" + (a + i * 3) + ".webp"
                : "/c" + (([0, 1, 1, 2, 3, 3][id] ?? id % 4) + 4 * i) + ".webp"
            }
          />
        ))}
      </div>
      <strong
        style={{
          backgroundColor: f.bg,
          fontSize: f.category === "Fandom" ? "11cqw" : undefined,
        }}
      >
        {f.category === "Fandom" ? (
          f.name
        ) : id === 0 ? (
          <>
            <Heart fill="currentColor" size={16} /> Klikara{" "}
            <Heart fill="currentColor" size={16} />
          </>
        ) : (
          "Klikara"
        )}
      </strong>
    </div>
  );
}
function Home() {
  const [pose, set] = useState(0);
  return (
    <>
      <section className="hero">
        <div className="ticket left">
          <Strip id={1} side={1} />
          <svg className="spark" viewBox="0 0 100 100" aria-hidden>
            <path d="M43 2 Q47 46 97 45 Q48 50 53 98 Q45 55 2 57 Q46 48 43 2" />
          </svg>
        </div>
        <div className="ticket right">
          <Strip id={0} side={2} />
          <svg className="heart" viewBox="0 0 120 100" aria-hidden>
            <path d="M57 91 C-56 23 40 -29 55 38 C83 -26 163 4 54 95 M51 84 C-27 27 28 -7 53 37" />
          </svg>
        </div>
        <div className="intro">
          <div className="eyebrow">
            <span />
            Photobooth online
            <span />
          </div>
          <h1>
            Foto dulu,
            <br />
            baru{" "}
            <em>
              pulang
              <svg viewBox="0 0 300 24" aria-hidden>
                <path d="M4 19 Q120 -3 295 11 Q155 3 48 22" />
              </svg>
            </em>
            .
          </h1>
          <p>
            Sendiri atau rame-rame, bikin strip foto
            <br className="wide" /> langsung dari kamera atau galeri kamu.
          </p>
          <div className="actions">
            <a className="primary" href="/studio">
              <Camera />
              Mulai foto
            </a>
            <a className="secondary" href="/studio?galeri">
              <ImagePlus size={21} />
              Pilih dari galeri
            </a>
          </div>
          <small>
            <LockKeyhole size={15} />
            Foto tetap di perangkatmu
          </small>
        </div>
      </section>
      <section className="roulette">
        <span>Ide pose</span>
        <h2 aria-live="polite">{poses[pose]}</h2>
        <button
          onClick={() =>
            set(
              (pose + 1 + Math.floor(Math.random() * (poses.length - 1))) %
                poses.length,
            )
          }
        >
          <Shuffle size={19} />
          Acak pose
        </button>
      </section>
      <Catalog home />
      <section className="event">
        <div>
          <h2>Bawa Klikara ke pestamu.</h2>
          <p>
            Siapkan bingkai dengan nama acara, lalu bagikan lewat kode QR. Tamu
            bisa foto dari HP masing-masing.
          </p>
          <a className="secondary" href="/acara">
            Atur acara <ArrowUpRight />
          </a>
        </div>
        <Strip id={4} />
      </section>
    </>
  );
}
function Catalog({ home = false }: { home?: boolean }) {
  const [n, set] = useState(0),
    [style, pick] = useState(
      !home && new URLSearchParams(location.search).get("kategori") === "fandom"
        ? "Fandom"
        : "Semua",
    );
  return (
    <section className="wrap">
      <div className="line">
        {home ? (
          <>
            <h2>Pilih bingkaimu</h2>
            <a href="/bingkai">
              Lihat semua <ArrowUpRight />
            </a>
          </>
        ) : (
          <>
            <h1>Koleksi bingkai</h1>
            <label>
              Jumlah foto
              <select value={n} onChange={(e) => set(+e.target.value)}>
                {[0, 1, 2, 3, 4].map((x) => (
                  <option key={x} value={x}>
                    {x || "Semua"}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>
      {!home && (
        <div className="groups catalog-groups">
          {["Semua", "Fandom", "Polos", "Manis", "Retro", "Grafis"].map((g) => (
            <button key={g} aria-pressed={style === g} onClick={() => pick(g)}>
              {g}
            </button>
          ))}
        </div>
      )}
      {style === "Fandom" && (
        <p>
          Desain penggemar buatan Klikara. Koleksi ini tidak berafiliasi dengan
          artis atau studio terkait.
        </p>
      )}
      {!home &&
        !frames.some(
          (f) =>
            (!n || f.n === n) && (style === "Semua" || style === f.category),
        ) && (
          <p>
            Tidak ada kombinasi ini.{" "}
            <button
              onClick={() => {
                set(0);
                pick("Semua");
              }}
            >
              Tampilkan semua
            </button>
          </p>
        )}
      <div className="catalog">
        {frames.map(
          (f, i) =>
            (home
              ? [0, 3, 5, 4].includes(i)
              : (!n || f.n === n) &&
                (style === "Semua" || style === f.category)) && (
              <a key={i} href={"/studio?frame=" + i}>
                <div>
                  <Strip id={i} />
                </div>
                <div className="line">
                  <strong>{f.name}</strong>
                  {f.n} foto <ArrowUpRight size={18} />
                </div>
              </a>
            ),
        )}
      </div>
    </section>
  );
}
const faq = [
  [
    "Bagaimana cara membuat PNG transparan?",
    "Buka Hapus latar, pilih Orang atau Benda, lalu masukkan foto. Geser batas objek dan kehalusan untuk merapikan tepi. Pakai kuas Hapus atau Pulihkan jika ada bagian yang terlewat. Unduh PNG transparan untuk menyimpan subjek saja.",
  ],
  [
    "Kapan latar studio berubah?",
    "Latar muncul setelah memotret atau memilih file. Pilih Latar lalu Studio untuk pilihan pasfoto atau potret. Pilihan Asli mengembalikan foto awal. Gunakan latar sederhana dan pencahayaan merata agar tepi rambut lebih jelas.",
  ],
  [
    "Bagaimana kalau kamera ditolak?",
    "Buka pengaturan situs di browser, izinkan kamera, lalu muat ulang. Tutup aplikasi lain yang memakai kamera. Kamu juga bisa memilih foto dari galeri.",
  ],
  [
    "Bisa mengulang satu pose saja?",
    "Di studio, pilih nomor foto yang ingin diganti. Bidik ulang atau pilih satu berkas. Foto lain tetap di tempatnya.",
  ],
  [
    "Bagaimana cara cetak dua strip?",
    "Gunakan bingkai tiga atau empat foto vertikal. Pilih format 4R dan unduh PNG. Cetak pada kertas 10 × 15 cm, lalu potong bagian tengah.",
  ],
  [
    "Di mana hasil foto saya?",
    "Unduhan masuk ke folder unduhan perangkat. Album hanya memuat foto yang kamu simpan secara manual di browser ini.",
  ],
  [
    "Bagaimana cara membagikan bingkai?",
    "Buka Untuk acara dan buat ruang pengelola di perangkat pribadi. Kode QR berisi nama acara dan gaya foto. Foto tamu tetap di perangkat mereka.",
  ],
  [
    "Kenapa warna filter berbeda?",
    "Beberapa browser lama tidak mendukung filter Canvas. Gunakan browser terbaru. Periksa pratinjau hasil sebelum mengunduh.",
  ],
];
function Help() {
  const [q, set] = useState("");
  const rows = faq.filter((r) =>
    r.join(" ").toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <section className="wrap narrow">
      <h1>Pusat bantuan</h1>
      <label className="search">
        <Search />
        <input
          type="search"
          placeholder="Cari kamera, cetak, album…"
          aria-label="Cari bantuan"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {rows.map(([a, b]) => (
        <article key={a}>
          <h2>{a}</h2>
          <p>{b}</p>
        </article>
      ))}
      {!rows.length && <p>Coba kata lain, misalnya “kamera”.</p>}
      <a href="/studio" className="primary">
        <Camera />
        Buka studio
      </a>
    </section>
  );
}
function Policy() {
  return (
    <section className="wrap narrow">
      <h1>Privasi dan ketentuan</h1>
      {[
        [
          "Kamera milikmu",
          "Klikara adalah proyek portofolio ksyncode. Kamera hanya menyala atas permintaanmu. Mikrofon tidak digunakan. File dan hasil foto diproses di browser.",
        ],
        [
          "Penyimpanan lokal",
          "Album dan pengaturan acara tersimpan di IndexedDB pada browser ini. Album dapat dibuka siapa saja yang memakai profil browser yang sama. Jangan simpan foto di perangkat umum. Hapus lewat Album atau bersihkan data situs untuk menghapus semuanya. Simpan salinan sebelum berganti perangkat.",
        ],
        [
          "Tautan dan layanan",
          "Nama acara dan gaya bingkai dapat dibaca siapa pun yang memegang tautan atau QR. Hindari informasi pribadi. Hosting Vercel dapat mencatat alamat IP dan permintaan halaman. Klikara tidak memasang pelacak iklan. Model pemisah subjek diunduh dari situs ini. Foto diproses di perangkat dan kebijakan koneksi membatasi permintaan ke situs ini.",
        ],
        [
          "Sebelum berbagi",
          "Gunakan foto yang boleh kamu pakai. Minta izin semua orang dalam foto sebelum membagikannya. Kamu bertanggung jawab atas salinan dan unduhan.",
        ],
      ].map(([a, b]) => (
        <article key={a}>
          <h2>{a}</h2>
          <p>{b}</p>
        </article>
      ))}
      <a href="/" className="secondary">
        <Check />
        Kembali ke beranda
      </a>
    </section>
  );
}
function App() {
  const page = (
    {
      "": <Home />,
      "/studio": <Studio />,
      "/bingkai": <Catalog />,
      "/hapus-latar": <Remove />,
      "/bantuan": <Help />,
      "/acara": <Acara />,
      "/album": <Album />,
      "/privasi": <Policy />,
    } as Record<string, React.ReactNode>
  )[here];
  return (
    <>
      <a className="skip" href="#utama">
        Ke konten
      </a>
      <Header />
      <main id="utama">
        <Suspense fallback={<p role="status">Membuka Klikara…</p>}>
          {page || (
            <section className="wrap">
              <h1>Halaman tidak ditemukan</h1>
              <a href="/">Kembali ke Klikara</a>
            </section>
          )}
        </Suspense>
      </main>
      <footer>
        <Logo />
        <a href="/privasi">Privasi dan ketentuan</a>
        <a href="/bantuan">Bantuan</a>
        <span>Proyek portofolio ksyncode</span>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
