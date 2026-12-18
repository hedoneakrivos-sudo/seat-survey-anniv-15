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
  {
    // 2 potongan kecil di samping stage
    category: 1,
    name: 'CAT 1',
    gates: ['VIP'],
    numbering: 'ltr',
    blockNames: ['Kiri', 'Kanan'],
    capacity: 60,
    rows: [
      { label: 'A', blocks: [15, 15] }, // 30
      { label: 'B', blocks: [15, 15] }, // 30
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
      { label: 'C', blocks: [17, 17] }, // 34
      { label: 'D', blocks: [17, 17] }, // 34
      { label: 'E', blocks: [17, 17] }, // 34
      { label: 'F', blocks: [17, 17] }, // 34
      { label: 'G', blocks: [17, 17] }, // 34
      { label: 'H', firstSeat: 11, blocks: [16, 16] }, // 32
      { label: 'I', firstSeat: 11, blocks: [16, 16] }, // 32
      { label: 'J', firstSeat: 11, blocks: [16, 16] }, // 32
      { label: 'K', firstSeat: 11, blocks: [16, 16] }, // 32
      { label: 'L', firstSeat: 11, blocks: [15, 15] }, // 30
      { label: 'M', firstSeat: 14, blocks: [14, 14] }, // 28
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
      { label: 'H', middleGap: 32, blocks: [10, 0, 10] }, // 20
      { label: 'I', middleGap: 32, blocks: [10, 0, 10] }, // 20
      { label: 'J', middleGap: 32, blocks: [10, 0, 10] }, // 20
      { label: 'K', middleGap: 32, blocks: [10, 0, 10] }, // 20
      { label: 'L', middleGap: 30, blocks: [10, 0, 10] }, // 20
      { label: 'M', middleGap: 28, blocks: [13, 0, 13] }, // 26
      { label: 'N', blocks: [8, 12, 6] }, // 26
      { label: 'O', blocks: [8, 12, 6] }, // 26
      { label: 'P', blocks: [8, 12, 6] }, // 26
      { label: 'Q', blocks: [13, 20, 9] }, // 42
      { label: 'R', blocks: [13, 20, 9] }, // 42
      { label: 'S', blocks: [12, 19, 9] }, // 40
      { label: 'T', blocks: [13, 21, 10] }, // 44
      { label: 'U', firstSeat: 19, blocks: [9, 14, 7] }, // 30
      { label: 'V', firstSeat: 19, blocks: [9, 14, 7] }, // 30
      { label: 'W', firstSeat: 19, blocks: [9, 14, 7] }, // 30
      { label: 'X', firstSeat: 19, blocks: [9, 14, 7] }, // 30
      { label: 'Y', firstSeat: 23, blocks: [9, 14, 7] }, // 30
      { label: 'Z', firstSeat: 24, blocks: [9, 14, 7] }, // 30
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
      { label: 'A', firstSeat: 1, blocks: [34, 34] }, // 68
      { label: 'B', firstSeat: 69, blocks: [35, 35] }, // 70
      { label: 'C', firstSeat: 139, blocks: [36, 36] }, // 72
      { label: 'D', firstSeat: 211, blocks: [36, 36] }, // 72
      { label: 'E', firstSeat: 283, blocks: [37, 37] }, // 74
      { label: 'F', firstSeat: 357, blocks: [38, 38] }, // 76
      { label: 'G', firstSeat: 433, blocks: [38, 38] }, // 76
      { label: 'H', firstSeat: 509, blocks: [39, 39] }, // 78
      { label: 'I', firstSeat: 587, blocks: [40, 40] }, // 80
      { label: 'J', firstSeat: 667, blocks: [40, 40] }, // 80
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
      { label: 'U', middleGap: 30, blocks: [18, 0, 18] }, // 36
      { label: 'V', middleGap: 30, blocks: [18, 0, 18] }, // 36
      { label: 'W', middleGap: 30, blocks: [18, 0, 18] }, // 36
      { label: 'X', middleGap: 30, blocks: [18, 0, 18] }, // 36
      { label: 'Y', middleGap: 30, blocks: [22, 0, 22] }, // 44
      { label: 'Z', middleGap: 30, blocks: [23, 0, 23] }, // 46
      { label: 'AA', blocks: [15, 19, 14] }, // 48
      { label: 'AB', blocks: [15, 20, 15] }, // 50
      { label: 'AC', blocks: [15, 20, 15] }, // 50
      { label: 'AD', blocks: [16, 21, 15] }, // 52
      { label: 'AE', blocks: [16, 21, 15] }, // 52
      { label: 'AF', blocks: [16, 22, 16] }, // 54
      { label: 'AG', blocks: [17, 22, 17] }, // 56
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
      { label: 'A', blocks: [15, 15, 14] }, // 44
      { label: 'B', blocks: [19, 19, 18] }, // 56
      { label: 'C', blocks: [22, 22, 22] }, // 66
      { label: 'D', blocks: [26, 25, 25] }, // 76
      { label: 'E', blocks: [47, 46, 46] }, // 139
      { label: 'F', blocks: [45, 43, 43] }, // 131
      { label: 'G', blocks: [70, 68, 68] }, // 206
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
      { label: 'C', firstSeat: 49, blocks: [5, 7, 11] }, // 23
      { label: 'D', firstSeat: 72, blocks: [5, 7, 11] }, // 23
      { label: 'E', firstSeat: 95, blocks: [5, 7, 11] }, // 23
      { label: 'F', firstSeat: 118, blocks: [5, 7, 11] }, // 23
      { label: 'G', firstSeat: 141, blocks: [5, 7, 11] }, // 23
      { label: 'H', firstSeat: 164, blocks: [5, 7, 11] }, // 23
      { label: 'I', firstSeat: 187, blocks: [5, 7, 11] }, // 23
      { label: 'J', firstSeat: 210, blocks: [1, 1, 1] }, // 3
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
