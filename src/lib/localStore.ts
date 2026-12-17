import type { PublicSeat } from './types';
import { normCode, normHandle, normNickname, type SeatFormValues, type Sex } from './validation';

const KEY = 'anniv15.local_seats.v1';

type StoredSeat = PublicSeat & { edit_token: string };

function readAll(): StoredSeat[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(rows: StoredSeat[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(rows));
  } catch {
    // abaikan jika storage penuh
  }
}

const stripToken = ({ edit_token: _, ...pub }: StoredSeat): PublicSeat => pub;

export function localFindSeatOwner(
  category: number,
  gate: string,
  rowLabel: string,
  seatNumber: number,
  excludeId?: string,
): PublicSeat | null {
  const g = normCode(gate);
  const r = normCode(rowLabel);
  const match = readAll()
    .filter(
      (s) =>
        s.category === category &&
        s.gate === g &&
        s.row_label === r &&
        s.seat_number === seatNumber &&
        (!excludeId || s.id !== excludeId),
    )
    .sort((a, b) => Number(a.is_duplicate) - Number(b.is_duplicate) || a.created_at.localeCompare(b.created_at));
  return match[0] ? stripToken(match[0]) : null;
}

export function localGetSeat(id: string): PublicSeat | null {
  const found = readAll().find((s) => s.id === id);
  return found ? stripToken(found) : null;
}

export function localSubmitSeat(v: SeatFormValues, editToken: string, forceDuplicate: boolean): PublicSeat {
  const all = readAll();
  const cat = v.category as number;
  const gate = normCode(v.gate);
  const row = normCode(v.row_label);
  const num = Number(v.seat_number);

  const taken = all.some((s) => s.category === cat && s.row_label === row && s.seat_number === num);
  if (taken && !forceDuplicate) {
    throw new Error('SEAT_TAKEN');
  }

  const created: StoredSeat = {
    id: crypto.randomUUID ? crypto.randomUUID() : `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    category: cat,
    gate,
    row_label: row,
    seat_number: num,
    nickname: normNickname(v.nickname),
    sex: v.sex as Sex,
    want_swap: false,
    x_username: normHandle(v.x_username) || null,
    ig_username: normHandle(v.ig_username) || null,
    is_duplicate: taken,
    created_at: new Date().toISOString(),
    edit_token: editToken,
  };
  writeAll([...all, created]);
  return stripToken(created);
}

export function localUpdateSeat(
  id: string,
  editToken: string,
  v: SeatFormValues,
  forceDuplicate: boolean,
): PublicSeat {
  const all = readAll();
  const idx = all.findIndex((s) => s.id === id);
  if (idx < 0) throw new Error('NOT_FOUND');
  if (all[idx].edit_token !== editToken) throw new Error('FORBIDDEN');

  const cat = v.category as number;
  const gate = normCode(v.gate);
  const row = normCode(v.row_label);
  const num = Number(v.seat_number);

  const taken = all.some((s) => s.id !== id && s.category === cat && s.row_label === row && s.seat_number === num);
  if (taken && !forceDuplicate) {
    throw new Error('SEAT_TAKEN');
  }

  const updated: StoredSeat = {
    ...all[idx],
    category: cat,
    gate,
    row_label: row,
    seat_number: num,
    nickname: normNickname(v.nickname),
    sex: v.sex as Sex,
    want_swap: false,
    x_username: normHandle(v.x_username) || null,
    ig_username: normHandle(v.ig_username) || null,
    is_duplicate: taken,
  };
  all[idx] = updated;
  writeAll(all);
  return stripToken(updated);
}

export function localDeleteSeat(id: string, editToken: string): void {
  const all = readAll();
  const idx = all.findIndex((s) => s.id === id);
  if (idx < 0) throw new Error('NOT_FOUND');
  if (all[idx].edit_token !== editToken) throw new Error('FORBIDDEN');
  writeAll(all.filter((s) => s.id !== id));
}

export function localGetRowSeats(category: number, rowLabel: string): PublicSeat[] {
  return readAll()
    .filter((s) => s.category === category && s.row_label === rowLabel)
    .sort((a, b) => a.seat_number - b.seat_number || a.created_at.localeCompare(b.created_at))
    .map(stripToken);
}

export function localGetCategorySeats(category: number): PublicSeat[] {
  return readAll()
    .filter((s) => s.category === category)
    .sort((a, b) => a.row_label.localeCompare(b.row_label) || a.seat_number - b.seat_number)
    .map(stripToken);
}

export function localGetCategoryStats(): Record<number, { total: number; swap: number }> {
  const out: Record<number, { total: number; swap: number }> = {};
  for (const s of readAll()) {
    const cur = (out[s.category] ??= { total: 0, swap: 0 });
    cur.total++;
  }
  return out;
}
