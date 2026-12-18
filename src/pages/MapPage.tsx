import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { SeatmapInteractive } from '../components/SeatmapInteractive';
import { CategorySeatMap } from '../components/CategorySeatMap';
import { CatCounters } from '../components/CatCounters';
import { CatInfoPanel } from '../components/CatInfoPanel';
import { HotspotEditor } from '../components/HotspotEditor';
import { Sheet } from '../components/Sheet';
import { GlassCard, SmileLoader } from '../components/theme';
import { Notice } from '../components/ui';
import { EVENT, getCatInfo } from '../config/catConfig';
import { getCategory } from '../lib/layout';
import { useIsDesktop } from '../hooks/useMediaQuery';
import { useCategoryStats } from '../hooks/useCategoryStats';
import { useCategorySeats } from '../hooks/useCategorySeats';
import { useMySeat } from '../hooks/useMySeat';
import { getSeat } from '../lib/api';
import type { PublicSeat } from '../lib/types';

export default function MapPage() {
  const [params, setParams] = useSearchParams();
  // editor hotspot hanya tersedia di dev server
  if (import.meta.env.DEV && params.get('editor') === '1') return <HotspotEditor />;
  return <MapView params={params} setParams={setParams} />;
}

function MapView({
  params,
  setParams,
}: {
  params: URLSearchParams;
  setParams: ReturnType<typeof useSearchParams>[1];
}) {
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const { stats, status } = useCategoryStats();
  const mine = useMySeat();
  const [mySeatRow, setMySeatRow] = useState<PublicSeat | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [heatmap, setHeatmap] = useState(false);
  /** 'venue' = denah isometrik, 'detail' = peta kursi per CAT (?view=detail) */
  const view: 'venue' | 'detail' = params.get('view') === 'detail' ? 'detail' : 'venue';

  const catParam = Number(params.get('cat'));
  const selected = getCatInfo(catParam) ? catParam : null;
  const layout = getCategory(selected);
  const detail = useCategorySeats(view === 'detail' ? selected : null);

  const update = useCallback(
    (patch: Record<string, string | null>) =>
      setParams(
        (p) => {
          const n = new URLSearchParams(p);
          for (const [k, v] of Object.entries(patch)) (v === null ? n.delete(k) : n.set(k, v));
          return n;
        },
        { replace: true },
      ),
    [setParams],
  );

  const select = useCallback(
    (cat: number) => {
      update({ cat: String(cat) });
      if (!isDesktop && view === 'venue') setSheetOpen(true);
    },
    [update, isDesktop, view],
  );
  const setView = (v: 'venue' | 'detail') => update({ view: v === 'detail' ? 'detail' : null });

  useEffect(() => {
    if (!mine) return setMySeatRow(null);
    let off = false;
    getSeat(mine.id)
      .then((s) => !off && setMySeatRow(s))
      .catch(() => {});
    return () => {
      off = true;
    };
  }, [mine]);

  const fill = (cat: number) => navigate(`/isi?cat=${cat}`);

  const totalAll = Object.values(stats).reduce((a, s) => a + s.total, 0);
  const myCatSeat = selected && mySeatRow?.category === selected ? mySeatRow : null;

  return (
    <div className="min-w-0 space-y-6">
      <header className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-gold-ink">
            <span>{EVENT.subtitle}</span>
            <span aria-hidden>·</span>
            <span>19 Des 2026 · Graha Unesa</span>
          </p>
          <h1 className="title-3d mt-2.5 text-3xl sm:text-5xl">
            Ayo Senyumlah, pilih CAT kamu
          </h1>
          <p className="mt-2 max-w-[58ch] text-sm text-[var(--on-sky-soft)] sm:text-base">
            Ketuk zona di denah untuk cek kursi terisi dan hubungi teman sebelahmu lewat sosmed.
            {status === 'ok' && totalAll > 0 && (
              <>
                {' '}
                <span className="whitespace-nowrap font-semibold text-[var(--on-sky)]">{totalAll} orang</span> sudah mengisi.
              </>
            )}
          </p>
        </div>

        {/* Elemen poster: emblem Ayo Senyumlah + balon senyum */}
        <PosterAccent />
      </header>

      {status === 'error' && <Notice tone="warn">Angka pengisi belum bisa dimuat. Peta tetap bisa dipakai.</Notice>}

      {/* CTA utama terpusat agar mudah ditemukan */}
      <div className="flex justify-center">
        <Link
          to={selected ? `/isi?cat=${selected}` : '/isi'}
          className="focus-ring inline-flex min-h-12 items-center justify-center rounded-full bg-gold-400 px-8 py-3 text-base font-bold tracking-wide text-gold-ink shadow-[0_8px_22px_-8px_rgb(232_168_0_/_0.75)] transition-[background-color,transform] duration-150 hover:bg-gold-300 active:scale-[0.98]"
        >
          {selected ? `ISI SEAT (CAT ${selected})` : 'ISI SEAT'}
        </Link>
      </div>

      {/* counter live per CAT */}
      <CatCounters stats={stats} selected={selected} onSelect={select} loading={status === 'loading'} />

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-6">
        <div className="min-w-0 space-y-3">
          <div className="flex items-center gap-2">
            <div
              role="tablist"
              aria-label="Tampilan peta"
              className="flex rounded-full border border-[var(--chip-border)] bg-[var(--chip)] p-1"
            >
              <ViewTab active={view === 'venue'} onClick={() => setView('venue')}>
                Denah
              </ViewTab>
              <ViewTab active={view === 'detail'} onClick={() => setView('detail')} disabled={!selected}>
                Kursi{selected ? ` CAT ${selected}` : ''}
              </ViewTab>
            </div>
            {view === 'venue' && (
              <Toggle on={heatmap} onClick={() => setHeatmap((v) => !v)} label="Mode heatmap">
                <span>Heatmap</span>
              </Toggle>
            )}
          </div>

          <GlassCard className="overflow-hidden rounded-3xl !p-1.5">
            {view === 'venue' ? (
              <>
                <SeatmapInteractive
                  selected={selected}
                  onSelect={select}
                  stats={stats}
                  myCategory={mySeatRow?.category ?? null}
                  heatmap={heatmap}
                  className="aspect-[19/12] w-full overflow-hidden rounded-[1.25rem] lg:aspect-auto lg:h-[min(62vh,600px)]"
                />
              </>
            ) : layout ? (
              <div className="p-2.5">
                <CategorySeatMap
                  key={layout.category}
                  layout={layout}
                  seats={detail.seats} gate={myCatSeat?.gate}
                  mySeat={myCatSeat ? { row_label: myCatSeat.row_label, seat_number: myCatSeat.seat_number } : null}
                  svgClassName="h-[46vh] min-h-64 sm:h-[52vh] lg:h-[min(58vh,560px)]"
                />
                {detail.status === 'loading' && (
                  <p className="mt-1 text-sm text-ink-soft" aria-live="polite">
                    Memuat kursi…
                  </p>
                )}
                {detail.status === 'error' && <Notice tone="warn">Data kursi belum bisa dimuat.</Notice>}
              </div>
            ) : (
              <p className="p-8 text-center text-sm text-ink-soft">Pilih CAT dulu untuk lihat peta kursinya.</p>
            )}
          </GlassCard>

          <Notice tone="warn">
            <strong className="font-semibold">Disclaimer:</strong> Susunan seat hanya perkiraan, bukan posisi pasti.
          </Notice>
        </div>

        {/* panel kanan (desktop) */}
        {isDesktop && (
          <GlassCard as="aside" className="sticky top-24 mt-0 rounded-3xl">
            {selected ? (
              <>
                <CatInfoPanel category={selected} stats={stats[selected]} onFill={() => fill(selected)} />
                {view === 'venue' && (
                  <button
                    type="button"
                    onClick={() => setView('detail')}
                    className="focus-ring mt-2 min-h-11 w-full rounded-full border border-[var(--soft-border)] bg-[var(--soft)] text-sm font-medium text-ink transition-colors hover:bg-[var(--soft-hover)]"
                  >
                    Lihat kursi CAT {selected}
                  </button>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center py-8 text-center">
                <SmileLoader className="mb-3 h-12 w-12" spin={false} />
                <p className="font-display text-xl font-semibold text-ink">Pilih zona di denah</p>
                <p className="mt-1 text-sm text-ink-soft">Arahkan kursor ke zona untuk lihat harga dan jumlah pengisi.</p>
              </div>
            )}
          </GlassCard>
        )}
      </div>

      {/* bottom sheet (mobile) */}
      {!isDesktop && selected && (
        <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title={getCatInfo(selected)!.name}>
          <CatInfoPanel category={selected} stats={stats[selected]} onFill={() => fill(selected)} hideChip />
          <button
            type="button"
            onClick={() => {
              setSheetOpen(false);
              setView('detail');
            }}
            className="focus-ring mt-2 min-h-12 w-full rounded-full border border-[var(--soft-border)] bg-[var(--soft)] text-sm font-medium text-ink"
          >
            🪑 Lihat kursi CAT {selected}
          </button>
        </Sheet>
      )}

      {/* tombol utama sticky di mobile */}
      {!isDesktop && selected && !sheetOpen && (
        <div className="sticky bottom-3 z-20 flex justify-center">
          <button
            type="button"
            onClick={() => (view === 'detail' ? fill(selected) : setSheetOpen(true))}
            className="focus-ring inline-flex min-h-13 items-center gap-2 rounded-full bg-gold-400 py-3 pl-3 pr-6 font-display text-base font-semibold text-gold-ink shadow-[0_10px_24px_-8px_rgb(232_168_0_/_0.8)]"
          >
            <SmileLoader className="h-7 w-7" spin={false} />
            {view === 'detail' ? `Isi seat di CAT ${selected}` : `Lihat ${getCatInfo(selected)!.name}`}
          </button>
        </div>
      )}
    </div>
  );
}

function Toggle({
  on,
  onClick,
  label,
  children,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={
        'focus-ring inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors ' +
        (on ? 'border-gold-400 bg-gold-400 text-gold-ink' : 'border-[var(--chip-border)] bg-[var(--chip)] text-ink hover:bg-[var(--surface-2)]')
      }
    >
      {children}
    </button>
  );
}

function ViewTab({
  active,
  onClick,
  disabled,
  children,
}: {
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      disabled={disabled}
      className={
        'focus-ring min-h-9 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors disabled:opacity-40 ' +
        (active ? 'bg-gold-400 text-gold-ink' : 'text-ink-soft hover:text-ink')
      }
    >
      {children}
    </button>
  );
}

/** Aksen visual terinspirasi poster: logo Ayo Senyumlah + balon senyum mengambang */
function PosterAccent() {
  return (
    <div
      className="relative mx-auto flex items-center gap-3 rounded-2xl border border-white/25 bg-white/15 px-4 py-3 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.06] md:mx-0"
      aria-hidden
    >
      {/* Balon kuning senyum */}
      <svg className="animate-float-slow h-14 w-11 shrink-0" viewBox="0 0 44 58" fill="none">
        <ellipse cx="22" cy="20" rx="17" ry="19" fill="#ffd23f" stroke="#2c1e00" strokeWidth="1.5" />
        <path d="M15 16c1-2 3-2 4 0M25 16c1-2 3-2 4 0" stroke="#2c1e00" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M15 24c3 4 11 4 14 0" stroke="#2c1e00" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M22 39l-2 4h4l-2-4z" fill="#ffd23f" stroke="#2c1e00" strokeWidth="1.2" />
        <path d="M22 43c2 5-3 9 1 14" stroke="var(--on-sky)" strokeWidth="1.4" strokeLinecap="round" />
      </svg>

      {/* Logo teks Ayo Senyumlah */}
      <div className="leading-none">
        <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--on-sky-soft)]">
          JKT48 15th Anniv
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-xl font-bold tracking-tight text-gold-300 drop-shadow-[0_2px_0_rgba(44,30,0,0.45)] sm:text-2xl">
          AYO
          <svg className="inline-block h-5 w-5" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10.5" fill="#ffd23f" stroke="#2c1e00" strokeWidth="1.6" />
            <circle cx="8.8" cy="10" r="1.2" fill="#2c1e00" />
            <circle cx="15.2" cy="10" r="1.2" fill="#2c1e00" />
            <path d="M8 14c2 2.8 6 2.8 8 0" stroke="#2c1e00" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
        <span className="block text-lg font-bold tracking-tight text-gold-300 drop-shadow-[0_2px_0_rgba(44,30,0,0.45)] sm:text-xl">
          SENYUMLAH
        </span>
      </div>

      {/* Balon hijau & pink kecil */}
      <div className="flex flex-col gap-1">
        <svg className="animate-float-slow h-9 w-7" style={{ animationDelay: '-1.8s' }} viewBox="0 0 32 42" fill="none">
          <ellipse cx="16" cy="14" rx="11" ry="13" fill="#57bc3c" stroke="#102a08" strokeWidth="1.3" />
          <circle cx="12.5" cy="12" r="1" fill="#102a08" />
          <circle cx="19.5" cy="12" r="1" fill="#102a08" />
          <path d="M12 16.5c2 2.2 6 2.2 8 0" stroke="#102a08" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M16 27c-1 4 2 8-1 13" stroke="var(--on-sky)" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <svg className="animate-float-slow h-8 w-6 self-end" style={{ animationDelay: '-3.4s' }} viewBox="0 0 28 36" fill="none">
          <ellipse cx="14" cy="12" rx="10" ry="11" fill="#ff56af" stroke="#3b0724" strokeWidth="1.3" />
          <circle cx="11" cy="10.5" r="1" fill="#3b0724" />
          <circle cx="17" cy="10.5" r="1" fill="#3b0724" />
          <path d="M10.5 14.5c1.8 2 5.2 2 7 0" stroke="#3b0724" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M14 23c1 4-2 7 1 11" stroke="var(--on-sky)" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
