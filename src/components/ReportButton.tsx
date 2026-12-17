import { useState } from 'react';
import { Sheet } from './Sheet';
import { Button, Notice, cx } from './ui';
import { friendlyError, reportSeat, type ReportReason } from '../lib/api';

const REASONS: { value: ReportReason; label: string }[] = [
  { value: 'palsu', label: 'Seat palsu / ngaku-ngaku' },
  { value: 'spam', label: 'Spam / isi asal' },
  { value: 'kasar', label: 'Nama atau sosmed kasar' },
  { value: 'lainnya', label: 'Lainnya' },
];

const DONE_KEY = 'anniv15.reported';
const readDone = (): string[] => {
  try {
    return JSON.parse(sessionStorage.getItem(DONE_KEY) ?? '[]');
  } catch {
    return [];
  }
};
const markDone = (id: string) => {
  try {
    sessionStorage.setItem(DONE_KEY, JSON.stringify([...new Set([...readDone(), id])]));
  } catch {
    /* noop */
  }
};

/**
 * Tombol kecil "Laporkan" + sheet pilihan alasan.
 * 3 laporan dari perangkat berbeda → entri disembunyikan otomatis sampai dicek admin.
 */
export function ReportButton({ seatId, nickname, className }: { seatId: string; nickname: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>('palsu');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(() => readDone().includes(seatId));

  async function send() {
    setBusy(true);
    setErr(null);
    try {
      await reportSeat(seatId, reason);
      markDone(seatId);
      setDone(true);
      setOpen(false);
    } catch (e) {
      setErr(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }

  const close = () => {
    setErr(null);
    setOpen(false);
  };

  if (done)
    return <span className={cx('text-xs font-semibold text-ink-soft', className)}>✓ Sudah dilaporkan</span>;

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setErr(null);
          setOpen(true);
        }}
        aria-label={`Laporkan entri ${nickname}`}
        className={cx(
          'focus-ring inline-flex min-h-9 shrink-0 items-center rounded-full border border-red-200/80 bg-red-50/70 px-3 py-1 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 active:scale-[0.98] dark:border-red-400/25 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20',
          className,
        )}
      >
        Laporkan
      </button>
      <Sheet
        open={open}
        onClose={close}
        title={`Laporkan "${nickname}"?`}
        actions={
          <>
            <Button variant="secondary" onClick={close} className="w-full sm:w-auto">
              Batal
            </Button>
            <Button variant="danger" loading={busy} onClick={send} className="w-full sm:w-auto">
              Kirim laporan
            </Button>
          </>
        }
      >
        <fieldset className="min-w-0 space-y-2.5">
          <legend className="mb-2.5 block w-full text-sm leading-relaxed text-ink-soft">
            Laporan anonim. Kalau beberapa orang melapor, entri ini disembunyikan dulu sampai dicek admin.
          </legend>
          {REASONS.map((r) => (
            <label
              key={r.value}
              className={cx(
                'flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left text-sm font-medium leading-snug text-ink transition-colors',
                reason === r.value
                  ? 'border-gold-500 bg-gold-400/20'
                  : 'border-[var(--line)] bg-[var(--surface-2)] hover:bg-[var(--soft)]',
              )}
            >
              <input
                type="radio"
                name={`report-${seatId}`}
                value={r.value}
                checked={reason === r.value}
                onChange={() => setReason(r.value)}
                className="h-4 w-4 shrink-0 accent-gold-500"
              />
              <span className="min-w-0 flex-1 break-words">{r.label}</span>
            </label>
          ))}
        </fieldset>
        {err && (
          <div className="mt-3">
            <Notice tone="error">{err}</Notice>
          </div>
        )}
      </Sheet>
    </>
  );
}
