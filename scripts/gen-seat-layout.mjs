// Generator estimasi seatLayout dari kuota tiket per CAT.
// Edit SPEC (kuota, jumlah baris, spread, rasio blok) lalu jalankan:
//   node scripts/gen-seat-layout.mjs src/config/seatLayout.ts
// Bagi kuota tiket per CAT ke baris & blok dengan total yang pas.
// rowTotals: jumlah kursi per baris (makin belakang makin panjang)
// ratios: porsi tiap blok dalam satu baris
function rowTotals(total, n, spread) {
  // pola linear: baris depan (1 - spread/2) x rata-rata, belakang (1 + spread/2) x
  const avg = total / n;
  const raw = Array.from({ length: n }, (_, i) => avg * (1 - spread / 2 + (spread * i) / Math.max(1, n - 1)));
  const out = raw.map(Math.floor);
  let rest = total - out.reduce((a, b) => a + b, 0);
  // sisa dibagi ke baris dengan pecahan terbesar
  const order = raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; rest > 0; k++, rest--) out[order[k % n][1]]++;
  return out;
}
function split(n, ratios) {
  const raw = ratios.map((r) => n * r);
  const out = raw.map(Math.floor);
  let rest = n - out.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; rest > 0; k++, rest--) out[order[k][1]]++;
  return out;
}
// Estimasi baris lantai bersambung dari depan ke belakang; tribun terpisah.
const offsets = { 2: 2, 3: 7, 5: 20 };
function rowLabel(cat, i) {
  i += offsets[cat] ?? 0;
  let label = '';
  for (; i >= 0; i = Math.floor(i / 26) - 1) label = String.fromCharCode(65 + i % 26) + label;
  return label;
}

// Jumlah khusus: CAT 6 mencakup E139 dan G160, SN 206 sementara diasumsikan di G; CAT 7 menyisakan J setelah I209.
const SPEC = [
  // cat, kuota, jumlah baris, spread, rasio blok
  [1, 60, 2, 0, [0.5, 0.5]],
  [2, 356, 11, 0, [0.5, 0.5], [34, 34, 34, 34, 34, 32, 32, 32, 32, 30, 28]],
  [3, 552, 19, 0, [0.3, 0.48, 0.22], [20,20,20,20,20, 26,26,26,26, 42,42,40,44, 30,30,30,30,30,30]],
  [4, 746, 10, 0, [0.5, 0.5], [68,70,72,72,74,76,76,78,80,80]],
  [5, 596, 13, 0, [0.3, 0.4, 0.3], [36,36,36,36, 44,46,48,50,50,52,52,54,56]],
  [6, 718, 7, 0, [0.34, 0.33, 0.33], [44, 56, 66, 76, 139, 131, 206]],
  [7, 212, 10, 0, [0.23, 0.28, 0.49], [...rowTotals(209, 9, 0), 3]],
];
for (const [cat, total, n, spread, ratios, custom] of SPEC) {
  const totals = custom ?? rowTotals(total, n, spread);
  if (totals.length !== n || totals.reduce((a,b) => a+b, 0) !== total) throw new Error('Cek kuota CAT ' + cat);
  const rows = totals.map((t, i) => ({ label: rowLabel(cat, i), blocks: split(t, ratios) }));
  const sum = rows.reduce((a, r) => a + r.blocks.reduce((x, y) => x + y, 0), 0);
  console.log(`CAT ${cat} kuota=${total} sum=${sum} ${sum === total ? 'OK' : 'SALAH'}`);
  console.log('  ' + rows.map((r) => `${r.label}:[${r.blocks.join(',')}]`).join(' '));
}

// Sisi luar dan tengah berbagi satu urutan nomor per row.
function shared(cat, label) {
  for (const [labels, outer, inner] of [['HIJKLM', 3, 2], ['UVWXYZ', 5, 3]]) {
    if (label.length !== 1 || !labels.includes(label)) continue;
    const count = id => SPEC.find(s => s[0] === id)[5][label.charCodeAt(0) - 65 - offsets[id]];
    if (cat === outer) return 'middleGap: ' + count(inner) + ', ';
    if (cat === inner) return 'firstSeat: ' + (1 + count(outer) / 2) + ', ';
  }
  return '';
}
// ---------- tulis seatLayout.ts ----------
import { writeFileSync } from 'node:fs';
const META = {
  1: { gates: ['VIP'], blocks: ['Kiri', 'Kanan'], note: '2 potongan kecil di samping stage' },
  2: { gates: ['VIP'], blocks: ['Kiri Island', 'Kanan Island'], note: '2 blok di kiri-kanan island stage' },
  3: { gates: ['VIP'], blocks: ['Atas', 'Tengah', 'Kanan Bawah'], note: 'floor depan + potongan atas + potongan kanan bawah' },
  4: { gates: ['B1', 'A1'], blocks: ['Atas', 'Kanan Bawah'], note: 'tribun melengkung atas & kanan bawah' },
  5: { gates: ['VIP'], blocks: ['Kiri', 'Tengah', 'Kanan'], note: 'area melengkung mengelilingi floor (lorong diasumsikan)' },
  6: { gates: ['B1', 'A1'], blocks: ['Kiri', 'Tengah', 'Kanan'], note: 'tribun melengkung kiri-bawah (lorong diasumsikan)' },
  7: { gates: ['B1', 'A1'], blocks: ['Atas Kiri', 'Bawah Kiri', 'Bawah'], note: 'pinggiran tribun, porsi blok mengikuti luas zona di denah' },
};
let ts = `/**
 * ============================================================
 *  SEAT LAYOUT CONFIG — ESTIMASI
 * ============================================================
 * Kuota tiket per CAT (capacity) diambil dari data penjualan:
 *   CAT 1: 60 · CAT 2: 356 · CAT 3: 552 · CAT 4: 746
 *   CAT 5: 596 · CAT 6: 718 · CAT 7: 212 · TOTAL 3.240
 *
 * Jumlah baris, kursi per baris, dan pembagian blok adalah ESTIMASI:
 * kuota dibagi rata ke beberapa baris (baris belakang sedikit lebih
 * panjang), lalu tiap baris dibagi ke blok sesuai bentuk zona di denah.
 * Totalnya dijamin sama dengan kuota (lihat seatLayout.test.ts).
 * Gate sesuai informasi Open Gate.
 *
 * Cara baca:
 * - \`gates\`      : gate yang melayani kategori tsb.
 * - \`numbering\`  : 'ltr' = seat no. 1 ada di paling KIRI (dilihat dari
 *                  kursi menghadap panggung); 'rtl' = sebaliknya.
 * - \`blockNames\` : nama blok dari kiri ke kanan.
 * - \`rows\`       : urut dari baris PALING DEKAT panggung.
 *                  \`blocks\` = jumlah kursi tiap blok, urut sesuai
 *                  \`blockNames\`. Di antara blok ada lorong.
 *                  Penomoran bersambung lintas blok.
 * - \`capacity\`   : kuota tiket resmi CAT ini.
 * - \`verified\`   : false = masih estimasi, jadi validasi hanya PERINGATAN.
 *                  Ubah ke true kalau sudah dicek ke denah resmi.
 */

export type NumberingDirection = 'ltr' | 'rtl';

export interface RowDef {
  label: string;
  /** CAT 4 dan 7: estimasi nomor bersambung antarbaris. */
  firstSeat?: number;
  /** Nomor yang ditempati CAT lain di antara dua blok sisi. */
  middleGap?: number;
  /** jumlah kursi per blok, urut sesuai blockNames */
  blocks: number[];
}

export interface CategoryLayout {
  category: number; // 1..7
  name: string;
  gates: string[];
  numbering: NumberingDirection;
  blockNames: string[];
  rows: RowDef[];
  /** kuota tiket resmi */
  capacity: number;
  sideGate?: 'B1' | 'A1';
  verified: boolean;
}

export const SEAT_LAYOUT: CategoryLayout[] = [
`;
for (const [cat, total, n, spread, ratios, custom] of SPEC) {
  const totals = custom ?? rowTotals(total, n, spread);
  const m = META[cat];
  ts += `  {
    // ${m.note}
    category: ${cat},
    name: 'CAT ${cat}',
    gates: [${m.gates.map((g) => `'${g}'`).join(', ')}],
    numbering: 'ltr',
    blockNames: [${m.blocks.map((b) => `'${b}'`).join(', ')}],
    capacity: ${total},
    rows: [
${totals.map((t, i) => `      { label: '${rowLabel(cat, i)}', ${cat === 4 || cat === 7 ? `firstSeat: ${1 + totals.slice(0, i).reduce((a, b) => a + b, 0)}, ` : shared(cat, rowLabel(cat, i))}blocks: [${split(t, shared(cat, rowLabel(cat, i)).startsWith('middleGap') ? [0.5, 0, 0.5] : ratios).join(', ')}] }, // ${t}`).join('\n')}
    ],
    verified: false,
  },
`;
}
ts += `];

export const CATEGORIES = SEAT_LAYOUT.map((c) => c.category);

/** Semua gate venue (gabungan), urut numerik */
export const ALL_GATES: string[] = Array.from(new Set(SEAT_LAYOUT.flatMap((c) => c.gates))).sort((a, b) =>
  a.localeCompare(b, 'id', { numeric: true }),
);

/** Total kuota semua CAT (3.240) */
export const TOTAL_CAPACITY = SEAT_LAYOUT.reduce((a, c) => a + c.capacity, 0);
`;
writeFileSync(process.argv[2], ts);
console.log('ditulis', process.argv[2]);
