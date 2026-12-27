import type { AdminSeat } from './api';
import { normCode } from './validation';

export type AdminSort = 'newest' | 'seat_asc' | 'seat_desc';

/**
 * Urutkan label row secara natural:
 * angka murni secara numerik (2 < 10), huruf murni per panjang lalu alfabet (A < Z < AA < AB).
 */
export function compareRowLabel(a: string, b: string): number {
  const ra = normCode(a);
  const rb = normCode(b);
  if (ra === rb) return 0;

  const isDigitsA = /^\d+$/.test(ra);
  const isDigitsB = /^\d+$/.test(rb);
  if (isDigitsA && isDigitsB) return Number(ra) - Number(rb);

  const isAlphaA = /^[A-Z]+$/.test(ra);
  const isAlphaB = /^[A-Z]+$/.test(rb);
  if (isAlphaA && isAlphaB) {
    if (ra.length !== rb.length) return ra.length - rb.length;
    return ra.localeCompare(rb);
  }

  return ra.localeCompare(rb, undefined, { numeric: true });
}

/**
 * Filter baris berdasarkan row_label (opsional) dan urutkan daftar admin.
 */
export function filterAndSortAdminSeats(
  rows: AdminSeat[],
  opts: { row: string; sort: AdminSort },
): AdminSeat[] {
  const targetRow = normCode(opts.row);
  const filtered = targetRow
    ? rows.filter((r) => normCode(r.row_label) === targetRow)
    : rows.slice();

  if (opts.sort === 'newest') return filtered;

  return filtered.sort((a, b) => {
    if (a.category !== b.category) return a.category - b.category;
    const rowCmp = compareRowLabel(a.row_label, b.row_label);
    if (rowCmp !== 0) return rowCmp;
    const seatCmp = opts.sort === 'seat_asc' ? a.seat_number - b.seat_number : b.seat_number - a.seat_number;
    if (seatCmp !== 0) return seatCmp;
    return a.created_at.localeCompare(b.created_at);
  });
}
