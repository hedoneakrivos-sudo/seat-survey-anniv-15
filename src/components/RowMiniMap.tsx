import { useEffect, useRef, useState } from 'react';
import type { CategoryLayout } from '../config/seatLayout';
import { getRow, visualBlocks } from '../lib/layout';
import type { PublicSeat } from '../lib/types';
import { igUrl, xUrl } from '../lib/api';
import { SEAT_STATE_CLASS as styles, SEAT_STATE_LABEL as labels, groupBySeat, seatState, type SeatState } from '../lib/seatState';
import { Badge, cx } from './ui';
import { ReportButton } from './ReportButton';

interface Props {
  layout: CategoryLayout;
  rowLabel: string;
  mySeat?: number | null;
  seats: PublicSeat[];
  /** Opsional: dipanggil saat user tap kursi */
  onPickSeat?: (seatNumber: number) => void;
  /** Kursi yang sedang dipilih untuk ditampilkan detailnya */
  selectedSeat?: number | null;
}

/**
 * Mini peta satu row: deretan kursi per blok, dipisah lorong.
 * Setiap kursi bisa di-tap untuk melihat siapa yang duduk dan link sosmednya.
 */
export function RowMiniMap({ layout, rowLabel, mySeat, seats, onPickSeat, selectedSeat }: Props) {
  const row = getRow(layout, rowLabel);
  const scroller = useRef<HTMLDivElement>(null);
  const mine = useRef<HTMLLIElement>(null);
  const [internalPicked, setInternalPicked] = useState<number | null>(null);

  const activeSeat = selectedSeat !== undefined ? selectedSeat : internalPicked;

  useEffect(() => {
    setInternalPicked(null);
  }, [rowLabel]);

  useEffect(() => {
    const s = scroller.current;
    const m = mine.current;
    if (!s || !m) return;
    s.scrollLeft = m.offsetLeft - s.clientWidth / 2 + m.clientWidth / 2;
  }, [rowLabel, mySeat]);

  if (!row) {
    return (
      <p className="text-sm text-ink-soft">
        Row {rowLabel} belum ada di data layout {layout.name}, jadi peta baris belum bisa ditampilkan.
      </p>
    );
  }

  const bySeat = groupBySeat(seats);
  const stateOf = (n: number): SeatState => seatState(bySeat.get(n), mySeat != null && n === mySeat);
  const blocks = visualBlocks(row, layout.numbering);

  const handleTap = (n: number) => {
    setInternalPicked((prev) => (prev === n ? null : n));
    onPickSeat?.(n);
  };

  const pickedOccupants = activeSeat != null ? (bySeat.get(activeSeat) ?? []) : [];

  return (
    <div className="min-w-0 space-y-3">
      <div className="text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
        ↑ Arah panggung
      </div>
      <div ref={scroller} className="w-full max-w-full overflow-x-auto pb-1.5" tabIndex={0} aria-label={`Peta Row ${rowLabel}, bisa digeser`}>
        <div className="mx-auto flex w-max items-end gap-4 px-1">
          {blocks.map((seatsInBlock, bi) => (
            <div key={bi} className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] font-medium text-ink-soft">{layout.blockNames[bi]}</span>
              <ol className="flex gap-1" aria-label={`Blok ${layout.blockNames[bi]}`}>
                {seatsInBlock.map((n) => {
                  const st = stateOf(n);
                  const who = bySeat.get(n)?.map((s) => s.nickname).join(', ');
                  const isPicked = activeSeat === n;
                  return (
                    <li key={n} ref={mySeat != null && n === mySeat ? mine : undefined}>
                      <button
                        type="button"
                        onClick={() => handleTap(n)}
                        title={who ? `No. ${n}: ${who}` : `No. ${n}: kosong`}
                        aria-pressed={isPicked}
                        className={cx(
                          'focus-ring grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-semibold tabular-nums transition-transform duration-150 active:scale-95',
                          styles[st],
                          isPicked && 'ring-2 ring-gold-400 ring-offset-2 ring-offset-[var(--surface-2)]',
                        )}
                      >
                        <span aria-hidden>{n}</span>
                        <span className="sr-only">
                          No. {n}, {labels[st]}
                          {who && st !== 'mine' ? `: ${who}` : ''}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </div>

      {activeSeat != null && (
        <div className="rounded-xl border border-[var(--line)] bg-[var(--soft)] p-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-ink">
              Row {rowLabel} · No. {activeSeat}
            </span>
            <button
              type="button"
              onClick={() => setInternalPicked(null)}
              className="focus-ring rounded-full px-2 py-0.5 text-xs text-ink-soft hover:bg-[var(--surface-2)] hover:text-ink"
              aria-label="Tutup detail kursi"
            >
              ✕
            </button>
          </div>
          {pickedOccupants.length === 0 ? (
            <p className="mt-1 text-ink-soft">Masih kosong — belum ada yang mengisi kursi ini.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {pickedOccupants.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--surface-2)] px-3 py-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-ink">{o.nickname}</span>
                    <Badge tone="muted">{o.sex === 'M' ? 'L' : 'P'}</Badge>
                    {o.is_duplicate && <Badge tone="dup">Duplikat</Badge>}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {o.x_username && (
                      <a
                        href={xUrl(o.x_username)}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="focus-ring inline-flex min-h-8 items-center rounded-full border border-[var(--line-strong)] bg-[var(--soft)] px-2.5 text-xs font-semibold text-ink hover:bg-[var(--soft-hover)]"
                      >
                        X @{o.x_username}
                      </a>
                    )}
                    {o.ig_username && (
                      <a
                        href={igUrl(o.ig_username)}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="focus-ring inline-flex min-h-8 items-center rounded-full border border-[var(--line-strong)] bg-[var(--soft)] px-2.5 text-xs font-semibold text-ink hover:bg-[var(--soft-hover)]"
                      >
                        IG @{o.ig_username}
                      </a>
                    )}
                    {!o.x_username && !o.ig_username && (
                      <span className="text-xs text-ink-soft">Sosmed belum diisi</span>
                    )}
                    <ReportButton seatId={o.id} nickname={o.nickname} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <Legend />
      <p className="text-xs text-ink-soft">
        <strong className="font-semibold text-ink">Disclaimer:</strong> susunan seat hanya perkiraan, bukan posisi pasti.
      </p>
    </div>
  );
}

export function Legend() {
  const items: [SeatState, string][] = [
    ['mine', 'Kamu'],
    ['taken', 'Terisi'],
    ['dup', 'Duplikat'],
    ['empty', 'Kosong'],
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-soft" aria-label="Keterangan warna">
      {items.map(([st, label]) => (
        <li key={st} className="flex items-center gap-1.5">
          <span
            className={cx('h-2.5 w-2.5 rounded-full', styles[st].split(' ').filter((c) => c.startsWith('bg-')).join(' '))}
            aria-hidden
          />
          {label}
        </li>
      ))}
    </ul>
  );
}
