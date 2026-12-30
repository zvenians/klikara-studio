export type Frame = {
  name: string;
  bg: string;
  ink: string;
  n: number;
  cols: number;
  motif?: string;
  category: string;
};
const art: Record<string, string> = {
  hati: '<path d="M24 39C-10 16 15 0 24 15C33 0 58 16 24 39"/>',
  bintang: '<path d="M24 0Q26 22 48 24Q26 26 24 48Q22 26 0 24Q22 22 24 0"/>',
  kotak: '<path d="M0 0H24V24H0ZM24 24H48V48H24Z"/>',
  titik: '<circle cx="12" cy="12" r="6"/><circle cx="36" cy="36" r="6"/>',
  strip: '<path d="M0 0H14V48H0ZM21 0H24V48H21Z"/>',
  bunga:
    '<path d="M24 13C10 -8 38 -8 24 13C45 -2 53 21 36 23C56 31 37 48 28 35C28 52 8 47 15 32C-2 42 -5 18 12 22C-4 6 20 1 24 13"/><circle cx="23" cy="24" r="6" fill="white"/>',
  gelombang:
    '<path d="M-1 10Q12 -1 24 10T49 10V16Q36 27 24 16T-1 16ZM-1 34Q12 23 24 34T49 34V40Q36 51 24 40T-1 40Z"/>',
  film: '<rect x="14" y="8" width="20" height="32" rx="3"/>',
  pita: '<path d="M24 20Q-2 -4 5 25Q7 34 22 25L9 42L18 40L24 27L30 40L39 42L26 25Q41 34 43 25Q50 -4 24 20"/>',
};
function tile(id: string, color: string) {
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><g fill="' +
        color +
        '" opacity="' +
        (id === "film" ? ".83" : ".52") +
        '">' +
        art[id] +
        "</g></svg>",
    )
  );
}
const spec: [string, string, string, number, number, string?, string?][] = [
  ["Ceri", "#ffe0e3", "#ac1727", 3, 1],
  ["Klasik", "#fffdf4", "#301a17", 3, 1],
  ["Tengah Malam", "#241f20", "#fff5de", 4, 1],
  ["Langit", "#c7e1ff", "#142b64", 4, 2],
  ["Mentega", "#ffe48a", "#622814", 1, 1],
  ["Daun", "#d4e6bd", "#264b31", 2, 1],
  ["Surat Cinta", "#ffeced", "#841327", 3, 1, "hati", "#ee3457"],
  ["Piknik", "#fff6dc", "#1d472e", 4, 2, "kotak", "#57935e"],
  ["Negatif 35", "#211c18", "#ffcf70", 4, 1, "film", "#fff3d4"],
  ["Pita Biru", "#dcecff", "#123471", 2, 1, "pita", "#2055aa"],
  ["Sakura", "#ffd0dc", "#721034", 1, 1, "bunga", "#da3765"],
  ["Komet", "#282242", "#fff3c1", 3, 1, "bintang", "#ffc458"],
  ["Soda", "#a4efe6", "#12454c", 2, 1, "titik", "#207e8b"],
  ["Catur", "#fffff7", "#181617", 3, 1, "kotak", "#201922"],
  ["Disko", "#621333", "#fff8df", 4, 2, "bintang", "#ff94cc"],
  ["Ombak", "#cee5ff", "#102e64", 4, 1, "gelombang", "#377cc9"],
  ["Korsase", "#fff0be", "#582b1a", 3, 1, "bunga", "#ef7529"],
  ["Sirkus", "#ffefdb", "#801409", 1, 1, "strip", "#dd2419"],
  ["Lavender", "#e1d9ff", "#361b66", 4, 2, "pita", "#7244cf"],
  ["Kopi Susu", "#573620", "#fff3d1", 2, 1, "film", "#edbf91"],
  ["Valentine", "#b51733", "#fffce9", 4, 1, "hati", "#ffd9e2"],
  ["Melon", "#e1ffd4", "#204926", 1, 1, "gelombang", "#459557"],
  ["Rintik", "#143c5d", "#e4f5ff", 3, 1, "titik", "#bee9ff"],
  ["Persik", "#ffcfac", "#673221", 2, 1, "strip", "#ff7a48"],
];
export const frames: Frame[] = spec.map(
  ([name, bg, ink, n, cols, id, color]) => ({
    name,
    bg,
    ink,
    n,
    cols,
    motif: id && color ? tile(id, color) : undefined,
    category: !id
      ? "Polos"
      : ["pita", "hati", "bunga"].includes(id)
        ? "Manis"
        : ["bintang", "film"].includes(id)
          ? "Retro"
          : "Grafis",
  }),
);
const tones: [string, string][] = [
  ["Asli", "none"],
  ["Monokrom", "grayscale(1) contrast(1.13)"],
  ["Senja", "sepia(.38) saturate(1.32)"],
  ["Film", "contrast(.9) sepia(.23) brightness(1.06)"],
  ["Dingin", "hue-rotate(15deg) saturate(.82)"],
  ["Susu", "brightness(1.15) contrast(.88) saturate(.73)"],
  ["Madu", "sepia(.53) saturate(1.6) brightness(1.09)"],
  ["Kamera Saku", "contrast(1.24) saturate(1.32) brightness(1.08)"],
  ["Mawar", "sepia(.25) hue-rotate(-27deg) saturate(1.5)"],
  ["Pudar", "contrast(.72) saturate(.54) brightness(1.1)"],
  ["Arang", "grayscale(1) contrast(1.65) brightness(.84)"],
  ["Sepia", "sepia(1) contrast(1.08)"],
  ["Perak", "grayscale(1) brightness(1.3) contrast(.87)"],
  ["Kakao", "sepia(.68) contrast(1.23) brightness(.78)"],
  [
    "Sianotipe",
    "grayscale(1) sepia(1) hue-rotate(154deg) saturate(2.7) contrast(1.3)",
  ],
  ["Merona", "saturate(1.16) brightness(1.12) hue-rotate(-9deg)"],
  ["Zaitun", "sepia(.48) hue-rotate(33deg) saturate(.85)"],
  [
    "Kabut",
    "saturate(.4) contrast(.82) sepia(.3) hue-rotate(155deg) brightness(1.16)",
  ],
  ["Lampu Kota", "contrast(1.28) saturate(1.7) brightness(.82)"],
  ["Terakota", "sepia(.65) saturate(1.9) hue-rotate(-21deg)"],
  ["Ungu Neon", "sepia(.55) hue-rotate(243deg) saturate(2.1)"],
  ["Pop", "saturate(2.2) contrast(1.16)"],
  ["Negatif", "invert(1)"],
  ["Permen", "sepia(.45) hue-rotate(283deg) saturate(1.55) brightness(1.15)"],
];
export const filters = tones.map((t) => t[0]),
  fx = tones.map((t) => t[1]);
export type Backdrop = {
  name: string;
  category: string;
  color: string;
  image?: string;
  pattern?: string;
};
export const backgrounds: Backdrop[] = [
  { name: "Asli", category: "Asli", color: "#fff9ee" },
  ...[
    "Beludru",
    "Bali",
    "Tokyo",
    "Hanami",
    "Satin",
    "Amalfi",
    "Alpen",
    "Tropis",
    "Awan",
  ].map((name, i) => ({
    name,
    category: "Suasana",
    color: "#fff9ee",
    image: "/bg" + i + ".webp",
  })),
  ...[
    "Putih",
    "Abu studio",
    "Biru pasfoto",
    "Merah pasfoto",
    "Sage",
    "Peach",
    "Lila",
    "Kuning",
    "Arang",
  ].map((name, i) => ({
    name,
    category: "Polos",
    color: [
      "#ffffff",
      "#bfc0bf",
      "#1666b6",
      "#cc191f",
      "#b4cfbb",
      "#ffccaa",
      "#c3b2ec",
      "#ffd655",
      "#25272b",
    ][i],
  })),
  ...["Cinta", "Gingham", "Berkilau", "Polka", "Daisy", "Laut"].map(
    (name, i) => ({
      name,
      category: "Motif",
      color: ["#ffdee9", "#fff1ca", "#28335a", "#fff7ed", "#f5e9ff", "#cfefff"][
        i
      ],
      pattern: tile(
        ["hati", "kotak", "bintang", "titik", "bunga", "gelombang"][i],
        ["#f47695", "#ff9d5c", "#ffdc74", "#9a6849", "#a17de4", "#7db9dd"][i],
      ),
    }),
  ),
];

export const fanStart = frames.length;
const fans: [string, string, string, number, number, string, string][] = [
  ["BTS", "#342059", "#efdfff", 3, 1, "hati", "#c9a5ff"],
  ["Marvel", "#bd1528", "#fff9e8", 4, 2, "ledakan", "#ffdd67"],
  ["BLACKPINK", "#141113", "#ffaccb", 2, 1, "pita", "#ff98bf"],
  ["Spider-Man", "#14255b", "#ffdbd9", 3, 1, "jaring", "#ff4454"],
  ["One Piece", "#ffe9b3", "#7c2817", 4, 1, "jangkar", "#2871a0"],
  ["Harry Potter", "#631826", "#ffd788", 2, 1, "kilat", "#ffca62"],
  ["TWICE", "#ffe1cf", "#952846", 1, 1, "hati", "#fd7e52"],
  ["Star Wars", "#12151c", "#ffe05c", 3, 1, "bintang", "#eeeaff"],
  ["aespa", "#bee4ff", "#241641", 4, 2, "bintang", "#6853cc"],
  ["Avengers", "#2b152d", "#ffeacc", 1, 1, "ledakan", "#d35555"],
  ["SEVENTEEN", "#ffd1dd", "#394077", 3, 1, "berlian", "#507ebf"],
  ["Naruto", "#ff942d", "#22150a", 2, 1, "pusaran", "#151924"],
];
Object.assign(art, {
  ledakan:
    '<path d="M25 1L29 16L45 7L35 23L48 29L32 30L35 47L21 35L7 45L13 28L0 20L16 18L11 3L23 14Z"/>',
  jaring:
    '<path stroke="currentColor" d="M0 0L48 48M48 0L0 48M0 24H48M24 0V48M0 0Q24 11 48 0Q37 24 48 48Q24 37 0 48Q11 24 0 0M12 12Q24 17 36 12Q31 24 36 36Q24 31 12 36Q17 24 12 12" fill="none" stroke-width="2"/>',
  jangkar:
    '<path d="M21 14H27V39Q35 37 37 30L32 31L43 22L46 35L42 32Q40 42 24 46Q8 42 6 32L2 35L5 22L16 31L11 30Q13 37 21 39ZM12 18H36V23H12Z"/><circle cx="24" cy="9" r="6" stroke="currentColor" stroke-width="4" fill="none"/>',
  kilat: '<path d="M23 2H40L29 18H41L9 47L19 27H6Z"/>',
  berlian:
    '<path d="M3 18L13 6H35L45 18L24 42ZM3 18H45M13 6L24 42L35 6M16 18L24 6L32 18" stroke="currentColor" stroke-width="3" fill="none"/>',
  pusaran:
    '<path d="M45 21C45 -4 3 -4 3 23C3 49 41 51 41 25C41 5 12 6 12 23C12 39 32 37 32 24C32 16 22 16 22 24" fill="none" stroke="currentColor" stroke-width="4"/>',
});
for (const [name, bg, ink, n, cols, icon, accent] of fans)
  frames.push({
    name,
    bg,
    ink,
    n,
    cols,
    motif: tile(icon, accent).replaceAll(
      "currentColor",
      encodeURIComponent(accent),
    ),
    category: "Fandom",
  });
export const studioStart = backgrounds.length;
backgrounds.push(
  ...[
    "Putih lembut",
    "Abu klasik",
    "Beige",
    "Biru wisuda",
    "Rose",
    "Hijau pastel",
    "Tirai krem",
    "Bata putih",
    "Hitam studio",
  ].map((name, i) => ({
    name,
    color: "#fff9ee",
    image: "/st" + i + ".webp",
    category: "Studio",
  })),
);
export const backdropOrder = [
  0,
  ...Array.from({ length: 9 }, (_, i) => i + studioStart),
  ...Array.from({ length: 9 }, (_, i) => i + 10),
  ...Array.from({ length: 9 }, (_, i) => i + 1),
  ...Array.from({ length: 6 }, (_, i) => i + 19),
];
