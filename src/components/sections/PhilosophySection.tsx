import { smoothScrollTo } from '@/lib/animations';
import { AmartyaEmblem } from '@/components/ui/AmartyaLogo';

/**
 * Our approach — a short centred statement under the hero, in the manner of
 * the reference site's introduction: the society's logo, two short paragraphs, one link.
 */
export function PhilosophySection() {
  return (
    <section
      id="philosophy"
      aria-labelledby="philosophy-title"
      className="relative flex min-h-[80svh] items-center justify-center px-[var(--gutter)] py-[clamp(96px,12vw,160px)]"
    >
      <div className="mx-auto flex max-w-[40rem] flex-col items-center text-center">
        <h2 id="philosophy-title" className="sr-only">
          Our approach
        </h2>
        <span className="flex aspect-square w-[clamp(148px,13vw,184px)] items-center justify-center rounded-full border border-ink/15 bg-white shadow-[inset_0_0_0_6px_#fff,inset_0_0_0_7px_rgba(10,12,11,0.06)]">
          <AmartyaEmblem className="w-[70%] translate-y-[2%]" />
        </span>
        <p className="mt-8 font-display text-[clamp(20px,1.7vw,24px)] font-light leading-[1.45] text-ink">
          Amartya exists to make finance make sense. Markets move on information, incentives and judgement, and
          learning to read them is a skill anyone can build.
        </p>
        <p className="mt-6 font-display text-[clamp(20px,1.7vw,24px)] font-light leading-[1.45] text-ink">
          We turn lectures, case studies and live markets into shared learning, so every IITM BS student can think
          clearly about money, risk and the economy.
        </p>
        <button
          type="button"
          onClick={() => smoothScrollTo('#domains', -20)}
          className="link-under mt-10 cursor-pointer text-[15px] font-medium text-ink"
        >
          Explore our domains
        </button>
      </div>
    </section>
  );
}
