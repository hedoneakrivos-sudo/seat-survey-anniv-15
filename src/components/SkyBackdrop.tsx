/**
 * Latar terinspirasi poster "Ayo Senyumlah": pendar sinar matahari hangat,
 * aksen layang-layang dan balon senyum lembut di tepi layar.
 */
export function SkyBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden [contain:strict]" aria-hidden>
      {/* pendar sinar matahari hangat di pojok kanan atas */}
      <div
        className="absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full blur-3xl"
        style={{ background: 'var(--glow)' }}
      />

      {/* layang-layang senyum halus di kanan atas */}
      <svg
        className="animate-float-slow absolute right-[4%] top-20 hidden h-28 w-28 opacity-25 dark:opacity-15 lg:block"
        viewBox="0 0 120 140"
        fill="none"
      >
        <polygon points="60,8 102,48 60,88 18,48" fill="#ffd23f" fillOpacity="0.35" stroke="var(--on-sky)" strokeWidth="1.5" />
        <circle cx="52" cy="44" r="2.5" fill="var(--on-sky)" />
        <circle cx="68" cy="44" r="2.5" fill="var(--on-sky)" />
        <path d="M51 54 Q60 62 69 54" stroke="var(--on-sky)" strokeWidth="2" strokeLinecap="round" />
        <path d="M60 88 Q68 112 52 134" stroke="var(--on-sky)" strokeWidth="1.4" strokeDasharray="3 3" />
      </svg>

      {/* balon senyum lembut di kiri atas */}
      <svg
        className="animate-float-slow absolute left-[3%] top-32 hidden h-24 w-20 opacity-20 dark:opacity-10 xl:block"
        style={{ animationDelay: '-2.5s' }}
        viewBox="0 0 80 110"
        fill="none"
      >
        <ellipse cx="40" cy="36" rx="24" ry="28" fill="#ff6b6b" fillOpacity="0.35" stroke="var(--on-sky)" strokeWidth="1.5" />
        <circle cx="33" cy="32" r="2" fill="var(--on-sky)" />
        <circle cx="47" cy="32" r="2" fill="var(--on-sky)" />
        <path d="M32 42 Q40 49 48 42" stroke="var(--on-sky)" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M40 64 Q36 84 44 104" stroke="var(--on-sky)" strokeWidth="1.2" />
      </svg>
    </div>
  );
}
