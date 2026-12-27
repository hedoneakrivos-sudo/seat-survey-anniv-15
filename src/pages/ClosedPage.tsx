/**
 * Halaman penutupan publik untuk survei kursi Ayo Senyumlah.
 * Seluruh route selain /admin menampilkan halaman ini.
 */
export default function ClosedPage() {
  return (
    <div
      className="grid min-h-dvh grid-rows-[auto_1fr_auto] text-center text-white"
      style={{
        fontFamily: 'system-ui, sans-serif',
        padding: 'clamp(24px,5vh,64px) 16px',
        background:
          'radial-gradient(ellipse at 50% 110%,#1978df,transparent 64%),linear-gradient(#071337,#12377c)',
      }}
    >
      <header
        className="font-bold uppercase"
        style={{
          fontSize: 'clamp(10px,2.5vw,13px)',
          letterSpacing: '0.16em',
          color: '#cde6ff',
        }}
      >
        Ayo Senyumlah &nbsp; · &nbsp; Seat Survey
      </header>

      <main className="self-center" style={{ padding: '38px 0' }}>
        <svg
          viewBox="0 0 220 90"
          aria-hidden="true"
          fill="#ffda54"
          className="mx-auto overflow-visible"
          style={{ width: 'clamp(145px,25vw,214px)' }}
        >
          <circle cx="110" cy="45" r="39" />
          <path
            d="M89 39q6-11 12 0m18 0q6-11 12 0M90 52q20 24 40 0"
            fill="none"
            stroke="#102453"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            id="closed-star"
            d="M37 17q1 15 14 16-13 2-14 16-2-14-14-16 12-1 14-16"
          />
          <use href="#closed-star" x="148" y="17" />
          <path d="M51 61l-8 9m118-49 7-11" stroke="#ff91bd" strokeWidth="6" />
          <circle cx="12" cy="59" r="3" fill="white" />
          <circle cx="204" cy="23" r="4" fill="white" />
        </svg>

        <h1
          lang="en"
          className="font-black"
          style={{
            margin: '16px 0 30px',
            fontFamily: "'Arial Black', system-ui, sans-serif",
            fontSize: 'clamp(20px,7vw,71px)',
            lineHeight: 1.05,
            letterSpacing: '-0.045em',
            textShadow: '0 0.065em #082867',
          }}
        >
          <span className="block" style={{ fontSize: '0.7em', letterSpacing: '0.05em' }}>
            SEE YOU{' '}
            <em className="italic" style={{ fontFamily: 'Georgia, serif', color: '#ffdc66' }}>
              at
            </em>
          </span>
          <span
            className="block"
            style={{ fontSize: '1.65em', color: '#ffda54', letterSpacing: '-0.06em' }}
          >
            JKT48 16th
          </span>
          <span className="block">ANNIVERSARRY</span>
        </h1>

        <p
          className="mx-auto"
          style={{
            margin: '10px auto',
            maxWidth: '36em',
            textWrap: 'balance',
            fontSize: 'clamp(15px,2.6vw,20px)',
            lineHeight: 1.6,
            color: '#deedff',
          }}
        >
          Terima kasih untuk <strong style={{ color: '#ffdf75' }}>1700++ pengisi</strong> survei
          kursi JKT48 15th Anniversary!
        </p>
        <p
          className="mx-auto"
          style={{
            margin: '10px auto',
            maxWidth: '36em',
            textWrap: 'balance',
            fontSize: 'clamp(15px,2.6vw,20px)',
            lineHeight: 1.6,
            color: '#deedff',
          }}
        >
          Berkat kalian, kami bisa saling menemukan sebelum konser dimulai. Sampai jumpa di konser
          berikutnya!
        </p>
      </main>

      <footer
        className="font-bold uppercase"
        style={{
          fontSize: 'clamp(10px,2.5vw,13px)',
          letterSpacing: '0.16em',
          color: '#cde6ff',
        }}
      >
        <span
          className="inline-block"
          style={{
            border: '1px solid #ffffff55',
            borderRadius: '32px',
            padding: '10px 18px',
            background: '#08184455',
          }}
        >
          Pengisian survei ditutup
        </span>
      </footer>
    </div>
  );
}
