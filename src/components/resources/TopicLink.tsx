import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { fetchWikiSummary, wikiUrl, type WikiSummary } from '@/lib/wikipedia';

/* ─────────────────────────────────────────────────────────────────────
   A resource topic that explains itself.

   Click: opens the topic's Wikipedia article in a new tab.
   Hover or keyboard focus: a small card with the article's summary.
   Touch: the first tap shows the card (it has a "Read on Wikipedia"
   link), a second tap on the topic opens the article.
   ───────────────────────────────────────────────────────────────────── */

const OPEN_DELAY = 280;
const CLOSE_DELAY = 160;
const GAP = 10;
const MARGIN = 12;

type Pos = { top: number; left: number; width: number; above: boolean };

export function TopicLink({ topic }: { topic: string }) {
  const id = useId();
  const anchorRef = useRef<HTMLAnchorElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<string>('mouse');
  const openTimer = useRef(0);
  const closeTimer = useRef(0);
  const [open, setOpen] = useState(false);
  const [summary, setSummary] = useState<WikiSummary | null | undefined>(undefined);
  const [pos, setPos] = useState<Pos | null>(null);
  const href = wikiUrl(topic);

  const show = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setOpen((was) => {
      if (!was) setPos(null); // measure afresh each time it opens
      return true;
    });
    fetchWikiSummary(topic).then(setSummary);
  }, [topic]);

  const scheduleShow = () => {
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(openTimer.current);
    openTimer.current = window.setTimeout(show, OPEN_DELAY);
    fetchWikiSummary(topic); // start loading while the delay runs
  };
  const scheduleHide = () => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY);
  };
  const hideNow = useCallback(() => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    setOpen(false);
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(openTimer.current);
      window.clearTimeout(closeTimer.current);
    },
    []
  );

  // Place the card under the topic (above it when there is no room), inside the viewport
  useLayoutEffect(() => {
    if (!open) return;
    const a = anchorRef.current;
    if (!a) return;
    const r = a.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const width = Math.min(340, vw - MARGIN * 2);
    const left = Math.min(Math.max(r.left + r.width / 2 - width / 2, MARGIN), vw - width - MARGIN);
    const height = cardRef.current?.offsetHeight ?? 220;
    const above = r.bottom + GAP + height > window.innerHeight - MARGIN && r.top - GAP - height > MARGIN;
    setPos({ top: above ? r.top - GAP - height : r.bottom + GAP, left, width, above });
  }, [open, summary]);

  // Close on scroll, resize, Escape, or a tap elsewhere
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        hideNow();
        anchorRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!anchorRef.current?.contains(t) && !cardRef.current?.contains(t)) hideNow();
    };
    window.addEventListener('scroll', hideNow, { passive: true, capture: true });
    window.addEventListener('resize', hideNow);
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('scroll', hideNow, { capture: true });
      window.removeEventListener('resize', hideNow);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open, hideNow]);

  const card =
    open &&
    createPortal(
      <div
        ref={cardRef}
        id={id}
        role="tooltip"
        onPointerEnter={() => window.clearTimeout(closeTimer.current)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && scheduleHide()}
        style={{
          position: 'fixed',
          top: pos?.top ?? -9999,
          left: pos?.left ?? -9999,
          width: pos?.width ?? 340,
        }}
        className={`z-[90] rounded-[4px] border border-line bg-paper p-5 text-left shadow-[0_24px_60px_-28px_rgba(10,12,11,0.35)] ${
          pos ? 'motion-safe:animate-[topic-card-in_180ms_ease-out]' : 'invisible'
        }`}
      >
        {summary === undefined ? (
          <div aria-label="Loading summary" className="space-y-2.5">
            <div className="h-5 w-1/2 rounded-sm bg-paper-2" />
            <div className="h-3 w-full rounded-sm bg-paper-2" />
            <div className="h-3 w-full rounded-sm bg-paper-2" />
            <div className="h-3 w-3/4 rounded-sm bg-paper-2" />
          </div>
        ) : summary ? (
          <>
            <div className="flex items-start gap-4">
              <p className="min-w-0 flex-1 font-display text-[20px] leading-[1.15] tracking-[-0.02em] text-ink">
                {summary.title}
              </p>
              {summary.thumbnail && (
                <img
                  src={summary.thumbnail.src}
                  alt=""
                  loading="lazy"
                  className="h-14 w-14 shrink-0 rounded-[3px] border border-line object-cover"
                />
              )}
            </div>
            <p className="mt-3 text-[14px] leading-[1.55] text-graphite">{summary.extract}</p>
          </>
        ) : (
          <p className="text-[14px] leading-[1.55] text-graphite">
            No short summary for “{topic}”. Wikipedia has more.
          </p>
        )}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
          <span className="text-[12px] text-mute">From Wikipedia</span>
          <a
            href={summary?.url ?? href}
            target="_blank"
            rel="noopener noreferrer"
            className="link-under text-[13px] font-medium text-ink hover:text-green"
          >
            Read on Wikipedia
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </div>
      </div>,
      document.body
    );

  return (
    <>
      <a
        ref={anchorRef}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-describedby={open ? id : undefined}
        onPointerDown={(e) => (pointerRef.current = e.pointerType)}
        onKeyDown={() => (pointerRef.current = 'keyboard')}
        onPointerEnter={(e) => e.pointerType === 'mouse' && scheduleShow()}
        onPointerLeave={(e) => e.pointerType === 'mouse' && scheduleHide()}
        onFocus={() => pointerRef.current === 'keyboard' && show()}
        onBlur={(e) => {
          if (!cardRef.current?.contains(e.relatedTarget as Node)) scheduleHide();
        }}
        onClick={(e) => {
          // On touch, the first tap explains; the second opens Wikipedia
          if (pointerRef.current !== 'mouse' && pointerRef.current !== 'keyboard' && !open) {
            e.preventDefault();
            show();
          }
        }}
        className="topic-link relative text-mute underline decoration-mute-2 decoration-dotted decoration-1 underline-offset-[3px] transition-colors duration-200 hover:text-green hover:decoration-green hover:decoration-solid focus-visible:text-green"
      >
        {topic}
        <span className="sr-only"> on Wikipedia (opens in new tab)</span>
      </a>
      {card}
    </>
  );
}
