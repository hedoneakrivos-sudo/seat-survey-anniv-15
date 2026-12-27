import { describe, expect, it } from 'vitest';
import type { AdminSeat } from './api';
import { compareRowLabel, filterAndSortAdminSeats } from './adminSeats';

const makeSeat = (id: string, o: Partial<AdminSeat> = {}): AdminSeat => ({
  id,
  category: 3,
  gate: 'VIP',
  row_label: 'A',
  seat_number: 1,
  nickname: `User ${id}`,
  sex: 'F',
  want_swap: false,
  x_username: null,
  ig_username: null,
  is_duplicate: false,
  created_at: '2026-12-10T00:00:00.000Z',
  hidden: false,
  report_count: 0,
  report_reasons: null,
  device_id: null,
  device_entries: 1,
  device_blocked: false,
  total_count: 1,
  ...o,
});

describe('compareRowLabel', () => {
  it('mengurutkan huruf satu digit lalu dua digit (A < Z < AA < AB)', () => {
    const rows = ['AB', 'A', 'AA', 'Z', 'B'];
    rows.sort(compareRowLabel);
    expect(rows).toEqual(['A', 'B', 'Z', 'AA', 'AB']);
  });

  it('mengurutkan angka secara numerik (2 < 10)', () => {
    const rows = ['10', '2', '1', '12'];
    rows.sort(compareRowLabel);
    expect(rows).toEqual(['1', '2', '10', '12']);
  });

  it('tidak peka huruf besar/kecil dan spasi', () => {
    expect(compareRowLabel(' aa ', 'AA')).toBe(0);
    expect(compareRowLabel(' b ', 'aa')).toBeLessThan(0);
  });
});

describe('filterAndSortAdminSeats', () => {
  const sample = [
    makeSeat('1', { category: 3, row_label: 'AA', seat_number: 10, created_at: '2026-12-10T03:00:00Z' }),
    makeSeat('2', { category: 3, row_label: 'B', seat_number: 33, created_at: '2026-12-10T02:00:00Z' }),
    makeSeat('3', { category: 3, row_label: 'B', seat_number: 2, created_at: '2026-12-10T04:00:00Z' }),
    makeSeat('4', { category: 3, row_label: 'B', seat_number: 10, created_at: '2026-12-10T01:00:00Z' }),
    makeSeat('5', { category: 2, row_label: 'C', seat_number: 5, created_at: '2026-12-10T05:00:00Z' }),
  ];

  it('memfilter row tanpa mempedulikan huruf besar/kecil dan spasi', () => {
    const res = filterAndSortAdminSeats(sample, { row: ' b ', sort: 'newest' });
    expect(res.map((r) => r.id)).toEqual(['2', '3', '4']);
  });

  it('mempertahankan urutan asli saat sort newest', () => {
    const res = filterAndSortAdminSeats(sample, { row: '', sort: 'newest' });
    expect(res.map((r) => r.id)).toEqual(['1', '2', '3', '4', '5']);
  });

  it('mengurutkan seat_asc berdasarkan CAT, row natural, lalu no. seat kecil ke besar', () => {
    const res = filterAndSortAdminSeats(sample, { row: '', sort: 'seat_asc' });
    expect(res.map((r) => `${r.category}-${r.row_label}-${r.seat_number}`)).toEqual([
      '2-C-5',
      '3-B-2',
      '3-B-10',
      '3-B-33',
      '3-AA-10',
    ]);
  });

  it('mengurutkan seat_desc berdasarkan no. seat besar ke kecil dalam CAT & row yang sama', () => {
    const res = filterAndSortAdminSeats(sample, { row: 'B', sort: 'seat_desc' });
    expect(res.map((r) => r.seat_number)).toEqual([33, 10, 2]);
  });
});
