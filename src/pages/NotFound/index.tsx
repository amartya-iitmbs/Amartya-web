import { TextCta } from '@/components/fx/primitives';
import { SEO } from '@/lib/seo';

/** Engraved punch-marked coin (karshapana) — drawn in hairline strokes. */
function EngravedCoin({ className = '' }: { className?: string }) {
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  return (
    <svg viewBox="0 0 240 240" fill="none" className={className} aria-hidden="true">
      {/* Rim + milled edge */}
      <circle cx="120" cy="120" r="112" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="120" cy="120" r="104" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      <g stroke="currentColor" strokeOpacity="0.4" strokeWidth="1">
        {ticks.map((deg) => (
          <line
            key={deg}
            x1="120"
            y1="10"
            x2="120"
            y2="15"
            transform={`rotate(${deg} 120 120)`}
          />
        ))}
      </g>
      <circle cx="120" cy="120" r="88" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="1 4" />

      {/* Six-armed sun symbol (shadaracakra) — classic punch mark */}
      <g stroke="currentColor" strokeWidth="1.15" strokeLinecap="round">
        <circle cx="120" cy="120" r="14" />
        <circle cx="120" cy="120" r="4" className="fill-green stroke-green" />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 120 120)`}>
            <line x1="120" y1="106" x2="120" y2="70" />
            <path d="M120 70 l-9 -12 M120 70 l9 -12" />
            <circle cx="120" cy="54" r="5" strokeOpacity="0.7" />
          </g>
        ))}
      </g>

      {/* Hill / stupa punch at the base of the rim */}
      <g stroke="currentColor" strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round">
        <path d="M96 196 a8 8 0 0 1 16 0 a8 8 0 0 1 16 0 a8 8 0 0 1 16 0" />
        <path d="M104 188 a8 8 0 0 1 16 0 a8 8 0 0 1 16 0" />
      </g>

      {/* An off-centre "missing" punch — the page that isn't there */}
      <rect
        x="160"
        y="44"
        width="22"
        height="22"
        transform="rotate(18 171 55)"
        className="stroke-green"
        strokeWidth="1.25"
        strokeDasharray="3 3"
      />
    </svg>
  );
}

export default function NotFoundPage() {
  return (
    <>
      <SEO
        title="Page Not Found | Amartya Finance Society"
        description="That page doesn't exist or hasn't launched yet."
        noindex={true}
      />
      <section className="relative overflow-hidden px-[var(--gutter)] pt-[clamp(120px,14vw,184px)] pb-[clamp(96px,14vw,200px)]">
        <div className="mx-auto grid max-w-[1200px] items-center gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <p
              aria-hidden="true"
              data-reveal
              className="t-display mt-6 text-[clamp(120px,22vw,320px)] leading-[0.8] text-ink"
            >
              4<em className="text-green">0</em>4
            </p>
            <h1
              data-reveal
              data-reveal-delay="0.1"
              className="t-display mt-8 text-[clamp(28px,3.2vw,48px)] text-ink"
            >
              This page isn&rsquo;t on the <em>ledger</em>.
            </h1>
            <p
              data-reveal
              data-reveal-delay="0.18"
              className="t-body mt-5 max-w-[34rem] text-graphite"
            >
              That page doesn&rsquo;t exist or hasn&rsquo;t launched yet.
            </p>
            <div data-reveal data-reveal-delay="0.24" className="mt-10">
              <TextCta to="/" className="text-ink hover:text-green">
                Back to home
              </TextCta>
            </div>
          </div>

          <div className="flex justify-center md:col-span-5" data-reveal="scale">
            <div className="relative w-[min(72vw,420px)] text-ink">
              <EngravedCoin className="spin-slow h-auto w-full [animation-duration:140s]" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
