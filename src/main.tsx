import { StrictMode, lazy, Suspense, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import ClosedPage from './pages/ClosedPage';
import { SkyBackdrop } from './components/SkyBackdrop';
import { SmileLoader } from './components/theme';
import { PageState } from './components/ui';
import { useTheme } from './hooks/useTheme';
import { EVENT } from './config/catConfig';
import './index.css';

// admin dipisah ke chunk sendiri, tidak ikut dimuat pengunjung biasa
const AdminPage = lazy(() => import('./pages/AdminPage'));

function AdminShell({ children }: { children: ReactNode }) {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  const label = dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap';

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-clip">
      <SkyBackdrop />
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[var(--sky-top)]/75 backdrop-blur-md dark:border-white/[0.06] dark:bg-[var(--sky-top)]/80">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <SmileLoader className="h-7 w-7 shrink-0" spin={false} />
            <span className="truncate text-sm font-semibold tracking-tight text-[var(--on-sky)] sm:text-base">
              {EVENT.title} · Admin
            </span>
          </div>
          <button
            type="button"
            onClick={toggle}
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
        </div>
      </header>

      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 lg:py-10">
        {children}
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 pb-8 pt-2 text-center text-xs text-ink-soft">
        <p className="font-medium text-ink">
          {EVENT.subtitle} · {EVENT.venue} · {EVENT.dateLabel}
        </p>
      </footer>
    </div>
  );
}

const router = createBrowserRouter([
  {
    path: '/admin',
    element: (
      <AdminShell>
        <Suspense fallback={<PageState kind="loading" title="Memuat…" />}>
          <AdminPage />
        </Suspense>
      </AdminShell>
    ),
    errorElement: <PageState kind="error" title="Halaman error">Coba muat ulang halaman ya.</PageState>,
  },
  {
    path: '*',
    element: <ClosedPage />,
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
