import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { SeatForm } from '../components/SeatForm';
import { SeatmapInteractive, CatChipBar } from '../components/SeatmapInteractive';
import { CategorySeatMap } from '../components/CategorySeatMap';
import { CatInfoPanel } from '../components/CatInfoPanel';
import { GlassCard } from '../components/theme';
import { Card, Notice, cx } from '../components/ui';
import { enableLocalMode, friendlyError, isLocalMode, isNetworkError, submitSeat } from '../lib/api';
import { newEditToken, setMySeat } from '../lib/storage';
import { useMySeat } from '../hooks/useMySeat';
import { supabaseConfigured } from '../lib/supabase';
import { emptyForm, normCode, type SeatFormValues } from '../lib/validation';
import { useIsDesktop } from '../hooks/useMediaQuery';
import { useCategoryStats } from '../hooks/useCategoryStats';
import { useCategorySeats } from '../hooks/useCategorySeats';
import { EVENT } from '../config/catConfig';
import { getCategory } from '../lib/layout';

type Patch = { seq: number; values: Partial<SeatFormValues> };

export default function SubmitPage() {
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const [error, setError] = useState<string | null>(null);
  const [networkRetry, setNetworkRetry] = useState<{ v: SeatFormValues; force: boolean } | null>(null);
  const [params, setParams] = useSearchParams();
  const [initial] = useState<SeatFormValues>(() => {
    const c = Number(params.get('cat'));
    return { ...emptyForm(), category: c >= 1 && c <= 7 ? c : null };
  });
  const [draft, setDraft] = useState<SeatFormValues>(initial);
  const [patch, setPatch] = useState<Patch | null>(null);
  const seq = useRef(0);
  const existing = useMySeat();
  const flash = (useLocation().state as { flash?: string } | null)?.flash;
  const { stats } = useCategoryStats();
  const [mapView, setMapView] = useState<'venue' | 'detail'>('venue');
  // drawer form di desktop: terbuka otomatis kalau CAT sudah dipilih
  const [drawerOpen, setDrawerOpen] = useState(!!initial.category);

  const category = draft.category;
  const layout = getCategory(category);
  const catSeats = useCategorySeats(mapView === 'detail' ? category : null);

  const applyPatch = (values: Partial<SeatFormValues>) => setPatch({ seq: ++seq.current, values });

  // form → URL: CAT terpilih tercermin di ?cat=, supaya refresh/back konsisten
  const onChange = useCallback(
    (v: SeatFormValues) => {
      setDraft(v);
      setParams(
        (p) => {
          const cur = p.get('cat');
          const next = v.category ? String(v.category) : null;
          if (cur === next) return p;
          const n = new URLSearchParams(p);
          if (next) n.set('cat', next);
          else n.delete('cat');
          return n;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  // denah → form
  const pickCategory = (cat: number) => {
    applyPatch({ category: cat });
    setDrawerOpen(true);
  };
  const pickSeat = (row: string, n: number, gate?: string) => {
    applyPatch({ ...(gate ? {gate} : {}), row_label: row, seat_number: String(n) });
    setDrawerOpen(true);
  };

  // pindah CAT dari form → kembali ke denah venue kalau CAT baru belum punya layout
  useEffect(() => {
    if (!layout && mapView === 'detail') setMapView('venue');
  }, [layout, mapView]);

  const onSubmit = async (v: SeatFormValues, force: boolean): Promise<'ok' | 'seat_taken'> => {
    setError(null);
    setNetworkRetry(null);
    const token = newEditToken();
    try {
      const row = await submitSeat(v, token, force);
      setMySeat({ id: row.id, editToken: token });
      navigate(`/seat/${row.id}`, {
        state: { flash: 'Seat kamu sudah tercatat.', celebrate: true, showNeighborPopup: true },
      });
      return 'ok';
    } catch (e) {
      const msg = (e as { message?: string })?.message ?? '';
      if (msg.includes('SEAT_TAKEN')) return 'seat_taken';
      if (isNetworkError(e)) setNetworkRetry({ v, force });
      setError(friendlyError(e));
      return 'ok';
    }
  };

  const retryLocal = async () => {
    if (!networkRetry) return;
    enableLocalMode();
    await onSubmit(networkRetry.v, networkRetry.force);
  };

  const notices = (
    <>
      {flash && <Notice tone="info">{flash}</Notice>}
      {(!supabaseConfigured || isLocalMode()) && (
        <Notice tone="warn">
          Mode lokal aktif: data disimpan sementara di perangkat ini (database Supabase belum terhubung).
        </Notice>
      )}
      {existing && (
        <Notice tone="info">
          Kamu sudah pernah isi dari perangkat ini.{' '}
          <Link className="font-bold underline" to={`/seat/${existing.id}`}>
            Lihat seat kamu
          </Link>
        </Notice>
      )}
    </>
  );

  const form = (
    <div className="space-y-3">
      <SeatForm
        initial={initial}
        patch={patch}
        submitLabel="Kirim seat"
        onSubmit={onSubmit}
        onChange={onChange}
        serverError={error}
      />
      {networkRetry && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-sm text-amber-900 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-100">
          <p className="font-medium">Server database tidak merespons.</p>
          <button
            type="button"
            onClick={() => void retryLocal()}
            className="mt-2 inline-flex min-h-9 items-center rounded-full bg-gold-400 px-3.5 py-1.5 text-xs font-semibold text-gold-ink transition hover:bg-gold-300"
          >
            Simpan di Mode Lokal (Preview)
          </button>
        </div>
      )}
    </div>
  );

  const map = (
    <div className="space-y-2.5">
      <GlassCard className="rounded-3xl !p-1.5">
        <div className="mb-1.5 flex items-center gap-2 px-1.5 pt-1.5">
          <div
            role="tablist"
            aria-label="Tampilan peta"
            className="flex rounded-full bg-[var(--soft)] p-1"
          >
            <Tab active={mapView === 'venue'} onClick={() => setMapView('venue')}>
              Denah
            </Tab>
            <Tab active={mapView === 'detail'} onClick={() => setMapView('detail')} disabled={!layout}>
              Kursi {category ? `CAT ${category}` : ''}
            </Tab>
          </div>
          {mapView === 'detail' && (
            <span className="ml-auto hidden text-xs text-ink-soft sm:inline">Tap kursi untuk isi Row &amp; No.</span>
          )}
        </div>
        {mapView === 'venue' || !layout ? (
          <>
            <SeatmapInteractive
              selected={category}
              onSelect={pickCategory}
              stats={stats}
              className={isDesktop ? 'h-[min(60vh,560px)] overflow-hidden rounded-[1.25rem]' : 'aspect-[19/12] w-full overflow-hidden rounded-[1.25rem]'}
            />
            <div className="px-1 pt-2">
              <CatChipBar selected={category} onSelect={pickCategory} stats={stats} />
            </div>
          </>
        ) : (
          <CategorySeatMap
            key={layout.category}
            layout={layout}
            seats={catSeats.seats}
            highlightRow={normCode(draft.row_label) || null}
            mySeat={
              draft.row_label && Number(draft.seat_number) >= 1
                ? { row_label: normCode(draft.row_label), seat_number: Number(draft.seat_number) }
                : null
            }
            gate={draft.gate} onPickSeat={pickSeat}
            svgClassName={isDesktop ? 'h-[min(56vh,520px)]' : 'h-[38vh] min-h-56'}
          />
        )}
      </GlassCard>
      <Notice tone="warn">
        <strong className="font-semibold">Disclaimer:</strong> Susunan seat hanya perkiraan, bukan posisi pasti.
      </Notice>
    </div>
  );

  const header = (
    <header>
      <p className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-gold-ink">
        <span>{EVENT.subtitle}</span>
        <span aria-hidden>·</span>
        <span>{EVENT.venue}</span>
      </p>
      <h1 id="form-title" className="title-3d mt-2.5 text-3xl sm:text-5xl">
        Kamu duduk di mana?
      </h1>
      <p className="mt-2 max-w-[60ch] text-sm text-[var(--on-sky-soft)] sm:text-base">
        Pilih CAT di denah, isi detail seat dan sosmed kamu, lalu langsung lihat siapa di kiri dan kananmu.
      </p>
    </header>
  );

  // ---------------- mobile: peta di atas, form di bawah ----------------
  if (!isDesktop) {
    return (
      <section aria-labelledby="form-title" className="min-w-0 space-y-4">
        {header}
        <div className="space-y-2">{notices}</div>
        {map}
        <Card>{form}</Card>
      </section>
    );
  }

  // ---------------- desktop: peta besar + side drawer berisi form ----------------
  return (
    <section aria-labelledby="form-title" className="space-y-4">
      {header}
      <div className="space-y-2">{notices}</div>
      <div
        className={cx(
          'grid items-start gap-5 transition-[grid-template-columns] duration-300',
          drawerOpen ? 'grid-cols-[minmax(0,1fr)_27rem]' : 'grid-cols-[minmax(0,1fr)_3.5rem]',
        )}
      >
        <div className="space-y-3">
          {map}
          {category && (
            <GlassCard>
              <CatInfoPanel
                category={category}
                stats={stats[category]}
                onFill={() => {
                  setDrawerOpen(true);
                  requestAnimationFrame(() => document.getElementById('f-gate')?.focus());
                }}
                ctaLabel="Lanjut isi Gate, Row, No."
              />
            </GlassCard>
          )}
        </div>

        <aside
          aria-label="Form isi seat"
          className="glass sticky top-24 max-h-[calc(100dvh-7rem)] overflow-hidden rounded-4xl"
        >
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            aria-expanded={drawerOpen}
            aria-controls="seat-drawer"
            className="focus-ring flex w-full items-center justify-between gap-2 px-4 py-3 font-display font-semibold text-lg text-ink"
          >
            {drawerOpen ? (
              <>
                <span>Isi seat kamu</span>
                <span aria-hidden>⟩</span>
                <span className="sr-only">Tutup form</span>
              </>
            ) : (
              <span className="mx-auto [writing-mode:vertical-rl]" title="Buka form">
                ⟨ Isi seat
              </span>
            )}
          </button>
          <div id="seat-drawer" hidden={!drawerOpen} className="max-h-[calc(100dvh-11rem)] overflow-y-auto px-4 pb-4">
            {form}
          </div>
        </aside>
      </div>
    </section>
  );
}

function Tab({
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
