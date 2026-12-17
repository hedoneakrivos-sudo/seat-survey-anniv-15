import { Link, NavLink, Outlet } from 'react-router-dom';
import { cx } from './components/ui';
import { useMySeat } from './hooks/useMySeat';
import { useTheme } from './hooks/useTheme';
import { SkyBackdrop } from './components/SkyBackdrop';
import { Countdown } from './components/Countdown';
import { SmileLoader } from './components/theme';
import { EVENT } from './config/catConfig';

export default function App() {
  const mine = useMySeat();
  const { theme, toggle } = useTheme();
  const nav = [
    { to: '/', label: 'Denah', end: true },
    { to: '/isi', label: 'Isi Seat', end: false },
    ...(mine ? [{ to: `/seat/${mine.id}`, label: 'Seatku', end: false }] : []),
  ];
  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-clip">
      <SkyBackdrop />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-gold-400 focus:px-4 focus:py-2 focus:font-medium focus:text-gold-ink"
      >
        Langsung ke konten
      </a>

      <header className="sticky top-0 z-30 border-b border-white/10 bg-[var(--sky-top)]/75 backdrop-blur-md dark:border-white/[0.06] dark:bg-[var(--sky-top)]/80">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
          <Link
            to="/"
            aria-label={`${EVENT.title} Seat Survey, beranda`}
            className="focus-ring flex min-w-0 items-center gap-2.5 rounded-lg py-1"
          >
            <SmileLoader className="h-7 w-7 shrink-0" spin={false} />
            <span className="flex min-w-0 items-baseline gap-2">
              <span className="truncate text-sm font-semibold tracking-tight text-[var(--on-sky)] sm:text-base">
                {EVENT.title}
              </span>
              <span className="hidden truncate text-xs text-[var(--on-sky-soft)] min-[440px]:inline">
                <Countdown className="font-medium text-gold-300" />
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <nav aria-label="Navigasi utama" className="flex items-center gap-1 sm:gap-2">
              {nav.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    cx(
                      'focus-ring relative inline-flex min-h-10 items-center whitespace-nowrap px-2.5 text-sm transition-colors duration-200',
                      isActive
                        ? 'font-semibold text-[var(--on-sky)] after:absolute after:inset-x-2.5 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-gold-400'
                        : 'font-medium text-[var(--on-sky-soft)] hover:text-[var(--on-sky)]',
                    )
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </nav>
            <ThemeToggle theme={theme} onToggle={toggle} />
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 lg:py-10">
        <Outlet />
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 pb-8 pt-2 text-center text-xs text-ink-soft">
        <p className="font-medium text-ink">
          {EVENT.subtitle} · {EVENT.venue} · {EVENT.dateLabel}
        </p>
        <p className="mx-auto mt-1 max-w-xl">
          Fan project tidak resmi. Seatmap dan desain milik penyelenggara/JKT48. Tidak berafiliasi dengan JKT48 atau
          penyelenggara.
        </p>
      </footer>
    </div>
  );
}

/** Tombol matahari/bulan. Ikon menunjukkan tema yang AKAN dipakai. */
function ThemeToggle({ theme, onToggle }: { theme: 'light' | 'dark'; onToggle: () => void }) {
  const dark = theme === 'dark';
  const label = dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className="focus-ring grid h-9 w-9 place-items-center rounded-full text-[var(--on-sky-soft)] transition-colors hover:bg-white/10 hover:text-[var(--on-sky)]"
    >
      {dark ? (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="4.2" fill="#ffc933" stroke="#ffc933" />
          <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="currentColor" fillOpacity=".15" />
        </svg>
      )}
    </button>
  );
}
