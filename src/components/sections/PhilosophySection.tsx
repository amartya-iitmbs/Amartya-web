import { Link } from 'react-router';
import { AmartyaEmblem } from '@/components/ui/AmartyaLogo';

/**
 * About Amartya — a short centred statement under the hero, in the manner of
 * the reference site's introduction: the society's logo, two short paragraphs, one link.
 */
export function PhilosophySection() {
  return (
    <section
      id="philosophy"
      aria-labelledby="philosophy-title"
      className="relative flex items-center justify-center px-[var(--gutter)] py-[clamp(52px,6vw,96px)]"
    >
      <div className="mx-auto flex max-w-[40rem] flex-col items-center text-center">
        <h2 id="philosophy-title" className="sr-only">
          About Amartya
        </h2>
        <span className="flex aspect-square w-[clamp(148px,13vw,184px)] items-center justify-center rounded-full border border-ink/15 bg-white shadow-[inset_0_0_0_6px_#fff,inset_0_0_0_7px_rgba(10,12,11,0.06)]">
          <AmartyaEmblem className="w-[70%] translate-y-[2%]" />
        </span>
        <p className="mt-8 font-display text-[clamp(20px,1.7vw,24px)] font-light leading-[1.45] text-ink">
          Amartya is the official finance society of the IIT Madras BS Degree. We welcome students at every level, with no prior finance knowledge needed.
        </p>
        <p className="mt-5 t-body max-w-[54ch] text-graphite">
          Join a workshop, research a company with classmates or test your ideas in a case competition.
          Our online bootcamps bring students across India together to learn from one another.
        </p>
        <Link to="/#domains" className="link-under mt-8 text-[15px] font-medium text-ink">
          Explore our domains
        </Link>
      </div>
    </section>
  );
}
