import { SEAT_LAYOUT, type CategoryLayout, type NumberingDirection, type RowDef } from '../config/seatLayout';

export function getCategory(category: number | null | undefined, gate?: string): CategoryLayout | undefined {
  const layout = SEAT_LAYOUT.find((c) => c.category === category);
  if (!layout || category !== 4 || (gate !== 'B1' && gate !== 'A1')) return layout;
  const side = gate === 'B1' ? 'Kiri' : 'Kanan';
  return { ...layout, name: 'CAT 4 ' + side, sideGate: gate, capacity: layout.capacity / 2,
    blockNames: [side], rows: layout.rows.map(r => ({ label: r.label, blocks: [r.blocks[0]],
      firstSeat: 1 + ((r.firstSeat ?? 1) - 1) / 2 })) };
}

export function getRow(layout: CategoryLayout | undefined, rowLabel: string): RowDef | undefined {
  return layout?.rows.find((r) => r.label === rowLabel);
}

export function seatCount(row: RowDef): number {
  return row.blocks.reduce((a, b) => a + b, 0);
}

/**
 * Rentang nomor seat per blok, diindeks sesuai urutan blok (kiri → kanan).
 * - 'ltr': seat 1 di blok paling kiri.
 * - 'rtl': seat 1 di blok paling kanan, jadi penomoran mulai dari blok terakhir.
 */
export function blockRanges(row: RowDef, dir: NumberingDirection = 'ltr'): { start: number; end: number }[] {
  const out: { start: number; end: number }[] = new Array(row.blocks.length);
  const order = row.blocks.map((_, i) => i);
  if (dir === 'rtl') order.reverse();
  let n = row.firstSeat ?? 1;
  for (const i of order) {
    out[i] = { start: n, end: n + row.blocks[i] - 1 };
    n += row.blocks[i] + (i === 1 ? row.middleGap ?? 0 : 0);
  }
  return out;
}

/** index blok (kiri → kanan) tempat seat berada, -1 kalau di luar row */
export function blockIndexOf(row: RowDef, seat: number, dir: NumberingDirection = 'ltr'): number {
  return blockRanges(row, dir).findIndex((r) => seat >= r.start && seat <= r.end);
}

/**
 * Urutan visual seat per blok, dari kiri ke kanan (menghadap panggung).
 * Dipakai untuk menggambar peta baris.
 */
export function visualBlocks(row: RowDef, dir: NumberingDirection = 'ltr'): number[][] {
  return blockRanges(row, dir).map(({ start, end }) => {
    const seats = Array.from({ length: end - start + 1 }, (_, i) => start + i);
    return dir === 'rtl' ? seats.reverse() : seats;
  });
}

export function seatRanges(row: RowDef): string {
  const start = row.firstSeat ?? 1;
  if (!row.middleGap) return start + '–' + (start + seatCount(row) - 1);
  return blockRanges(row).filter(r => r.end >= r.start).map(r => r.start + '–' + r.end).join(' / ');
}

/** Format "Gate 2/3/4" */
export function formatGateList(gates: string[]): string {
  return 'Gate ' + gates.join('/');
}
