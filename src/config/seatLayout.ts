/**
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
 * - `gates`      : gate yang melayani kategori tsb.
 * - `numbering`  : 'ltr' = seat no. 1 ada di paling KIRI (dilihat dari
 *                  kursi menghadap panggung); 'rtl' = sebaliknya.
 * - `blockNames` : nama blok dari kiri ke kanan.
 * - `rows`       : urut dari baris PALING DEKAT panggung.
 *                  `blocks` = jumlah kursi tiap blok, urut sesuai
 *                  `blockNames`. Di antara blok ada lorong.
 *                  Penomoran bersambung lintas blok.
 * - `capacity`   : kuota tiket resmi CAT ini.
 * - `verified`   : false = masih estimasi, jadi validasi hanya PERINGATAN.
 *                  Ubah ke true kalau sudah dicek ke denah resmi.
 */

export type NumberingDirection = 'ltr' | 'rtl';

export interface RowDef {
  label: string;
  /** CAT 7: estimasi nomor bersambung antarbaris. */
  firstSeat?: number;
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
  verified: boolean;
}

export const SEAT_LAYOUT: CategoryLayout[] = [
  {
    // 2 potongan kecil di samping stage
    category: 1,
    name: 'CAT 1',
    gates: ['VIP'],
    numbering: 'ltr',
    blockNames: ['Kiri', 'Kanan'],
    capacity: 60,
    rows: [
      { label: 'A', blocks: [10, 10] }, // 20
      { label: 'B', blocks: [10, 10] }, // 20
      { label: 'C', blocks: [10, 10] }, // 20
    ],
    verified: false,
  },
  {
    // 2 blok di kiri-kanan island stage
    category: 2,
    name: 'CAT 2',
    gates: ['VIP'],
    numbering: 'ltr',
    blockNames: ['Kiri Island', 'Kanan Island'],
    capacity: 356,
    rows: [
      { label: 'D', blocks: [20, 20] }, // 40
      { label: 'E', blocks: [21, 20] }, // 41
      { label: 'F', blocks: [22, 21] }, // 43
      { label: 'G', blocks: [22, 22] }, // 44
      { label: 'H', blocks: [23, 22] }, // 45
      { label: 'I', blocks: [23, 23] }, // 46
      { label: 'J', blocks: [24, 24] }, // 48
      { label: 'K', blocks: [25, 24] }, // 49
    ],
    verified: false,
  },
  {
    // floor depan + potongan atas + potongan kanan bawah
    category: 3,
    name: 'CAT 3',
    gates: ['VIP'],
    numbering: 'ltr',
    blockNames: ['Atas', 'Tengah', 'Kanan Bawah'],
    capacity: 552,
    rows: [
      { label: 'L', blocks: [12, 19, 9] }, // 40
      { label: 'M', blocks: [12, 20, 9] }, // 41
      { label: 'N', blocks: [13, 20, 9] }, // 42
      { label: 'O', blocks: [13, 21, 9] }, // 43
      { label: 'P', blocks: [13, 21, 10] }, // 44
      { label: 'Q', blocks: [13, 22, 10] }, // 45
      { label: 'R', blocks: [14, 23, 10] }, // 47
      { label: 'S', blocks: [14, 23, 11] }, // 48
      { label: 'T', blocks: [15, 23, 11] }, // 49
      { label: 'U', blocks: [15, 24, 11] }, // 50
      { label: 'V', blocks: [15, 25, 11] }, // 51
      { label: 'W', blocks: [16, 25, 11] }, // 52
    ],
    verified: false,
  },
  {
    // tribun melengkung atas & kanan bawah
    category: 4,
    name: 'CAT 4',
    gates: ['B1', 'A1'],
    numbering: 'ltr',
    blockNames: ['Atas', 'Kanan Bawah'],
    capacity: 746,
    rows: [
      { label: 'A', blocks: [34, 34] }, // 68
      { label: 'B', blocks: [35, 35] }, // 70
      { label: 'C', blocks: [36, 35] }, // 71
      { label: 'D', blocks: [36, 36] }, // 72
      { label: 'E', blocks: [37, 37] }, // 74
      { label: 'F', blocks: [38, 37] }, // 75
      { label: 'G', blocks: [39, 38] }, // 77
      { label: 'H', blocks: [39, 39] }, // 78
      { label: 'I', blocks: [40, 40] }, // 80
      { label: 'J', blocks: [41, 40] }, // 81
    ],
    verified: false,
  },
  {
    // area melengkung mengelilingi floor (lorong diasumsikan)
    category: 5,
    name: 'CAT 5',
    gates: ['VIP'],
    numbering: 'ltr',
    blockNames: ['Kiri', 'Tengah', 'Kanan'],
    capacity: 596,
    rows: [
      { label: 'X', blocks: [20, 27, 20] }, // 67
      { label: 'Y', blocks: [21, 27, 21] }, // 69
      { label: 'Z', blocks: [21, 29, 21] }, // 71
      { label: 'AA', blocks: [22, 29, 22] }, // 73
      { label: 'AB', blocks: [23, 30, 23] }, // 76
      { label: 'AC', blocks: [24, 31, 23] }, // 78
      { label: 'AD', blocks: [24, 32, 24] }, // 80
      { label: 'AE', blocks: [25, 33, 24] }, // 82
    ],
    verified: false,
  },
  {
    // tribun melengkung kiri-bawah (lorong diasumsikan)
    category: 6,
    name: 'CAT 6',
    gates: ['B1', 'A1'],
    numbering: 'ltr',
    blockNames: ['Kiri', 'Tengah', 'Kanan'],
    capacity: 718,
    rows: [
      { label: 'A', blocks: [48, 46, 46] }, // 140
      { label: 'B', blocks: [48, 47, 47] }, // 142
      { label: 'C', blocks: [49, 48, 47] }, // 144
      { label: 'D', blocks: [49, 48, 48] }, // 145
      { label: 'E', blocks: [50, 49, 48] }, // 147
    ],
    verified: false,
  },
  {
    // pinggiran tribun, porsi blok mengikuti luas zona di denah
    category: 7,
    name: 'CAT 7',
    gates: ['B1', 'A1'],
    numbering: 'ltr',
    blockNames: ['Atas Kiri', 'Bawah Kiri', 'Bawah'],
    capacity: 212,
    rows: [
      { label: 'A', firstSeat: 1, blocks: [5, 7, 12] }, // 24
      { label: 'B', firstSeat: 25, blocks: [5, 7, 12] }, // 24
      { label: 'C', firstSeat: 49, blocks: [5, 7, 12] }, // 24
      { label: 'D', firstSeat: 73, blocks: [5, 7, 12] }, // 24
      { label: 'E', firstSeat: 97, blocks: [5, 7, 12] }, // 24
      { label: 'F', firstSeat: 121, blocks: [5, 7, 11] }, // 23
      { label: 'G', firstSeat: 144, blocks: [5, 7, 11] }, // 23
      { label: 'H', firstSeat: 167, blocks: [5, 7, 11] }, // 23
      { label: 'I', firstSeat: 190, blocks: [5, 7, 11] }, // 23
    ],
    verified: false,
  },
];

export const CATEGORIES = SEAT_LAYOUT.map((c) => c.category);

/** Semua gate venue (gabungan), urut numerik */
export const ALL_GATES: string[] = Array.from(new Set(SEAT_LAYOUT.flatMap((c) => c.gates))).sort((a, b) =>
  a.localeCompare(b, 'id', { numeric: true }),
);

/** Total kuota semua CAT (3.240) */
export const TOTAL_CAPACITY = SEAT_LAYOUT.reduce((a, c) => a + c.capacity, 0);
