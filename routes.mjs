import fs from "node:fs";
const origin = new URL(
  process.env.SITE_URL || "https://klikara-studio.vercel.app",
).origin;
const base = fs.readFileSync("dist/index.html", "utf8");
let urls = "";
for (const [path, title, desc] of [
  [
    "",
    "Photobooth Online Gratis",
    "Foto bareng dari HP atau laptop, pilih bingkai dan unduh strip untuk dicetak. Foto tetap di perangkatmu.",
  ],
  [
    "hapus-latar",
    "Hapus latar foto",
    "Pisahkan orang atau benda dari latar dan unduh PNG transparan di perangkatmu.",
  ],
  [
    "studio",
    "Studio foto",
    "Ambil foto dengan timer dan arahan pose atau masukkan foto dari galeri.",
  ],
  [
    "bingkai",
    "Koleksi bingkai",
    "Coba strip analog, kontak empat foto dan cetakan instan.",
  ],
  [
    "album",
    "Album saya",
    "Buka dan kelola hasil foto yang kamu simpan di perangkat ini.",
  ],
  [
    "acara",
    "Kelola acara",
    "Atur bingkai untuk acara dan bagikan kode QR kepada tamu.",
  ],
  [
    "bantuan",
    "Pusat bantuan",
    "Cari cara mengaktifkan kamera, mencetak foto dan menggunakan mode tamu.",
  ],
  [
    "privasi",
    "Privasi dan ketentuan",
    "Pelajari tempat penyimpanan foto, izin kamera dan cara menghapus data.",
  ],
  ["404", "Halaman tidak ditemukan", "Kembali ke Klikara."],
]) {
  const url = origin + "/" + path,
    name = title + " | Klikara",
    hide = ["404", "album", "acara"].includes(path);
  if (!hide) urls += "<url><loc>" + url + "</loc></url>";
  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Klikara",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web",
    url: origin,
    inLanguage: "id",
    offers: { "@type": "Offer", price: 0, priceCurrency: "IDR" },
  });
  fs.writeFileSync(
    "dist/" + (path || "index") + ".html",
    base.replace(
      "<title>Klikara</title>",
      `<title>${name}</title><meta name="description" content="${desc}"><link rel="canonical" href="${url}"><meta property="og:title" content="${name}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:description" content="${desc}"><meta property="og:image" content="${origin}/share.webp">${hide ? '<meta name="robots" content="noindex">' : ""}<script type="application/ld+json">${schema}</script>`,
    ),
  );
}
fs.writeFileSync(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml",
);
fs.writeFileSync(
  "dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls +
    "</urlset>",
);
fs.copyFileSync(
  "node_modules/@mediapipe/tasks-vision/NOTICE",
  "dist/licenses/mediapipe-notice.txt",
);
