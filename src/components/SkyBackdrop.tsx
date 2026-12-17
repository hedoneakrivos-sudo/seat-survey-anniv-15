/**
 * Latar minimalis halus: aksen cahaya lembut di pojok atas tanpa elemen dekoratif berlebihan.
 */
export function SkyBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden [contain:strict]" aria-hidden>
      <div
        className="absolute -right-32 -top-32 h-96 w-96 rounded-full blur-3xl"
        style={{ background: 'var(--glow)' }}
      />
    </div>
  );
}
