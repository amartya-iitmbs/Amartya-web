import { useEffect, useRef } from 'react';
import { useStats } from '@/lib/content';
import { prefersReducedMotion } from '@/lib/animations';

export function ImpactSection() {
  const items = useStats();
  const ref = useRef<HTMLDListElement>(null);
  useEffect(() => {
    const list = ref.current;
    if (!list || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    let frame = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const values = list.querySelectorAll<HTMLElement>('[data-count]');
      const start = performance.now();
      const tick = (time: number) => {
        const fraction = Math.min(1, Math.max(0, time - start) / 780);
        const progress = 1 - (1 - fraction) ** 3;
        values.forEach((node) => {
          node.textContent = String(Math.round(Number(node.dataset.count) * progress));
        });
        if (fraction < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    io.observe(list);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  return (
    <section id="impact" aria-label="Amartya in numbers" className="px-[var(--gutter)]">
      <dl ref={ref} className="grid grid-cols-2 gap-y-8 border-y border-line py-10 text-center md:grid-cols-4">
        {items.map(({ id, numericValue, suffix, label }) => (
          <div key={id} className="flex flex-col-reverse justify-end gap-3 border-line px-2 even:border-l md:not-first:border-l">
            <dt className="text-sm text-graphite">{label}</dt>
            <dd className="t-display text-[clamp(44px,6vw,96px)] text-green">
              <span className="sr-only">{numericValue}{suffix}</span>
              <span aria-hidden="true"><span key={numericValue} data-count={numericValue}>{numericValue}</span>{suffix}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
