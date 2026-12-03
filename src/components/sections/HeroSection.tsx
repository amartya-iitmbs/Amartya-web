import { useEffect, useRef } from 'react';
import { createScrollScope, gsap, prefersReducedMotion } from '@/lib/animations';
import { onIntroDone } from '@/lib/intro';

const MARKERS = ['₹', '$', '₿', '€', '₹', '¥', '£', '%'];

/** Engraved coin-dial that lives inside the hero disc (echo of the opening). */
function CoinDial() {
  return (
    <svg viewBox="-300 -300 600 600" className="h-full w-full" aria-hidden="true" fill="none">
      <g stroke="#0a0c0b">
        <circle r="290" strokeWidth="0.6" strokeOpacity="0.5" />
        <circle r="276" strokeWidth="10" strokeOpacity="0.16" strokeDasharray="1.2 8.4" />
        <circle r="262" strokeWidth="0.5" strokeOpacity="0.35" />
        <circle r="180" strokeWidth="0.5" strokeOpacity="0.18" strokeDasharray="2 6" />
        <line x1="-290" y1="0" x2="290" y2="0" strokeWidth="0.5" strokeOpacity="0.12" />
        <line x1="0" y1="-290" x2="0" y2="290" strokeWidth="0.5" strokeOpacity="0.12" />
      </g>
      {MARKERS.map((m, i) => {
        const a = (i / MARKERS.length) * Math.PI * 2 - Math.PI / 2;
        return (
          <text
            key={i}
            x={Math.cos(a) * 240}
            y={Math.sin(a) * 240}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="15"
            fill={i % 2 === 0 ? '#1c634d' : '#0a0c0b'}
            fillOpacity="0.55"
            transform={`rotate(${((a + Math.PI / 2) * 180) / Math.PI} ${Math.cos(a) * 240} ${Math.sin(a) * 240})`}
            style={{ fontFamily: 'Fraunces Variable, Georgia, serif' }}
          >
            {m}
          </text>
        );
      })}
    </svg>
  );
}

export function HeroSection() {
  const rootRef = useRef<HTMLElement>(null);

  // Entrance after the opening sequence
  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;
    const lines = root.querySelectorAll('[data-hero-line]');
    const fades = root.querySelectorAll('[data-hero-fade]');
    const disc = root.querySelector('[data-hero-disc]');
    gsap.set(lines, { yPercent: 105 });
    gsap.set(fades, { opacity: 0 });
    gsap.set(disc, { scale: 0.94, opacity: 0 });
    let tl: gsap.core.Timeline | null = null;
    const off = onIntroDone(() => {
      tl = gsap
        .timeline()
        .to(disc, { scale: 1, opacity: 1, duration: 1.6, ease: 'power3.out' }, 0)
        .to(lines, { yPercent: 0, duration: 1.3, stagger: 0.1, ease: 'expo.out' }, 0.3)
        .to(fades, { opacity: 1, duration: 1, stagger: 0.12, ease: 'power2.out' }, 0.7);
    });
    return () => {
      off();
      tl?.kill();
    };
  }, []);

  // Scroll — the copy fades while the disc deepens a touch
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return createScrollScope(root, ({ gsap }) => {
      gsap.to('[data-hero-parallax-title]', {
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top top', end: '60% top', scrub: true },
      });
      gsap.to('[data-hero-parallax-disc]', {
        scale: 1.06,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
      });
    });
  }, []);

  return (
    <section ref={rootRef} id="top" aria-labelledby="hero-title" className="relative h-[100svh] min-h-[560px] overflow-x-clip">
      <div data-hero-parallax-disc className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div
          data-hero-disc
          data-brush-exclude="circle"
          className="relative aspect-square w-[min(94svh,92vw)] rounded-full border border-ink/15"
          style={{
            background:
              'radial-gradient(circle at 50% 30%, rgba(255,255,255,1) 0%, rgba(246,247,244,0.9) 55%, rgba(232,235,230,0.95) 100%)',
            boxShadow:
              'inset 0 0 0 10px rgba(255,255,255,0.7), inset 0 0 0 11px rgba(10,12,11,0.08), 0 40px 120px -60px rgba(10,12,11,0.25)',
          }}
        >
          <div className="spin-slow absolute inset-[4%] opacity-40">
            <CoinDial />
          </div>
        </div>
      </div>

      {/* copy — one group, centred on the disc */}
      <div data-hero-parallax-title className="absolute inset-0 z-10 flex items-center justify-center px-[var(--gutter)]">
        <div className="flex w-[min(94svh,92vw)] flex-col items-center px-[11%] text-center">
          <h1 id="hero-title" className="t-display text-[clamp(38px,min(4.6vw,7.4svh),124px)] leading-[1.02] text-ink">
            <span className="line-mask">
              <span data-hero-line className="line-mask-inner">
                Where <em className="text-green">Wealth</em>
              </span>
            </span>{' '}
            <span className="line-mask">
              <span data-hero-line className="line-mask-inner">Becomes Wisdom</span>
            </span>
          </h1>
          <p
            data-hero-fade
            className="mt-[clamp(14px,2.6svh,24px)] max-w-[min(30rem,72%)] font-display 2xl:max-w-[40rem] text-[clamp(15px,2svh,25px)] font-light leading-[1.5] text-graphite"
          >
            The student-led finance society of the IIT Madras BS Degree, learning markets, investing and economics
            together.
          </p>
        </div>
      </div>
    </section>
  );
}
