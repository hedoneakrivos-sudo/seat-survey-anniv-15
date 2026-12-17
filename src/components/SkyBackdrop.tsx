/**
 * Latar terinspirasi poster "Ayo Senyumlah": cahaya matahari lembut di kanan atas
 * dan garis layang-layang geometris tipis yang tidak mengganggu keterbacaan.
 */
export function SkyBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden [contain:strict]" aria-hidden>
      {/* pendar sinar matahari hangat di pojok kanan atas */}
      <div
        className="absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full blur-3xl"
        style={{ background: 'var(--glow)' }}
      />
      {/* aksen layang-layang geometris ultra-tipis khas poster */}
      <svg
        className="absolute right-[6%] top-16 hidden h-44 w-44 opacity-[0.14] dark:opacity-[0.08] md:block"
        viewBox="0 0 180 180"
        fill="none"
      >
        <polygon points="90,14 142,66 90,118 38,66" stroke="var(--on-sky)" strokeWidth="1.5" />
        <path d="M90 14v104M38 66h104" stroke="var(--on-sky)" strokeWidth="1" strokeDasharray="3 4" />
        <path d="M90 118 Q 102 146 84 176" stroke="var(--on-sky)" strokeWidth="1.2" />
      </svg>
    </div>
  );
}
