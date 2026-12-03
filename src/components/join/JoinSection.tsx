import { useId, useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { MaskLines } from '@/components/fx/primitives';
import { Select } from '@/components/ui/Select';
import { siteConfig } from '@/config/site';
import {
  EMPTY_REGISTRATION,
  IITM_LEVELS,
  IITM_HOUSES,
  RESIDENTIAL_STATES,
  FINANCE_INTERESTS,
  type SocietyRegistration,
} from '@/content/programs';
import {
  hasRegistered,
  getRegisteredName,
  submitRegistration,
  validateRegistration,
  type RegistrationErrors,
} from '@/lib/registration';

const unlockedLinks = [
  {
    id: 'whatsapp',
    label: 'WhatsApp community',
    description: 'Discussions, study circles and event alerts',
    url: siteConfig.contacts.whatsappCommunityUrl,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    description: 'Announcements and society life',
    url: siteConfig.contacts.instagramUrl,
  },
  {
    id: 'bootcamp',
    label: 'Bootcamp schedule',
    description: 'Curriculum, timeline and session archive',
    url: siteConfig.contacts.bootcampScheduleUrl,
  },
  {
    id: 'email',
    label: 'Email the core team',
    description: 'Collaborations, speakers and contributions',
    url: `mailto:${siteConfig.contacts.email}`,
  },
];

/* Underline-only ledger inputs on ink: hairline rule, green focus. */
const fieldBase =
  'w-full rounded-none border-0 border-b bg-transparent px-0 py-3 text-[16px] text-white placeholder:text-white/30 transition-[border-color,box-shadow] duration-300 focus:outline-none focus:border-green-glow focus:shadow-[0_1px_0_0_var(--color-green-glow)]';

const fieldBorder = (invalid?: string) =>
  invalid ? 'border-[#ff8a7a]' : 'border-white/20 hover:border-white/45';

const toOptions = (list: readonly string[]) => list.map((v) => ({ value: v, label: v }));

const LEVEL_OPTIONS = toOptions(IITM_LEVELS);
const STATE_OPTIONS = toOptions(RESIDENTIAL_STATES);
const HOUSE_OPTIONS = toOptions(IITM_HOUSES);
const INTEREST_OPTIONS = toOptions(FINANCE_INTERESTS);

function describedBy(id: string, error?: string, hint?: boolean) {
  const ids = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean);
  return ids.length ? ids.join(' ') : undefined;
}

export function JoinSection() {
  const uid = useId();
  const [values, setValues] = useState<SocietyRegistration>(EMPTY_REGISTRATION);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [unlocked, setUnlocked] = useState(() => hasRegistered());
  const [name, setName] = useState<string | null>(() => getRegisteredName());
  const [formError, setFormError] = useState<string | null>(null);

  function update<K extends keyof SocietyRegistration>(
    key: K,
    value: SocietyRegistration[K]
  ) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key as keyof RegistrationErrors]) {
      setErrors((e) => ({ ...e, [key]: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const found = validateRegistration(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = document.getElementById(
        `${uid}-${Object.keys(found)[0]}`
      );
      first?.focus();
      return;
    }

    setSubmitting(true);
    const result = await submitRegistration(values);
    setSubmitting(false);

    if (result.ok) {
      setName(values.fullName.trim().split(' ')[0]);
      setUnlocked(true);
    } else {
      setFormError(result.error);
    }
  }

  const submitLabel = submitting ? 'Opening the doors…' : 'Get the links';

  return (
    <section
      id="join"
      aria-labelledby={`${uid}-heading`}
      className="tex-grain tex-grain-dark relative overflow-hidden bg-ink text-white [color-scheme:dark]"
    >

      {/* Faint engraved horizon ring behind the heading */}
      <div
        className="pointer-events-none absolute left-1/2 top-[clamp(40px,6vw,96px)] aspect-square w-[min(150vw,1500px)] -translate-x-1/2 rounded-full border border-white/[0.07]"
        aria-hidden="true"
      />

      <div className="relative z-10 px-[var(--gutter)] py-[clamp(96px,14vw,200px)]">
        <div className="mx-auto max-w-[1200px]">

          {/* Heading */}
          <div className="mt-[clamp(48px,7vw,104px)] text-center">
            <MaskLines
              as="h2"
              id={`${uid}-heading`}
              lines={[
                <>
                  <em className="text-green-glow">Enter</em> the Ledger
                </>,
              ]}
              className="t-display text-[clamp(52px,10vw,168px)]"
            />
            <p
              data-reveal
              data-reveal-delay="0.15"
              className="t-body mx-auto mt-7 max-w-[34rem] text-white/60"
            >
              Submit your details to unlock the WhatsApp community, study circles,
              and society updates.
            </p>
          </div>

          <div className="mt-[clamp(64px,8vw,120px)] h-px w-full bg-white/15" data-reveal="rule" />

          <div className="grid grid-cols-1 gap-14 pt-[clamp(40px,5vw,72px)] lg:grid-cols-12 lg:gap-12">
            {/* Side meta: direct channels */}
            <aside className="lg:col-span-4" data-reveal>
              <p className="t-label text-white/45">Direct contact</p>
              <ul className="mt-5 space-y-3 text-[15px]" role="list">
                <li>
                  <a
                    href={`mailto:${siteConfig.contacts.email}`}
                    className="link-sweep text-white/85 transition-colors hover:text-green-glow [overflow-wrap:anywhere]"
                  >
                    {siteConfig.contacts.email}
                  </a>
                </li>
                <li>
                  <a
                    href={siteConfig.contacts.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 text-white/85 transition-colors hover:text-green-glow"
                  >
                    <span className="link-sweep">Instagram</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                </li>
                <li>
                  <a
                    href={siteConfig.contacts.whatsappCommunityUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 text-white/85 transition-colors hover:text-green-glow"
                  >
                    <span className="link-sweep">WhatsApp</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                </li>
              </ul>

              <div className="mt-10 border-t border-white/15 pt-6">
                <p className="t-label text-green-glow">Eligibility</p>
                <p className="mt-3 max-w-[30ch] text-[14px] leading-relaxed text-white/60">
                  Every IITM BS student in good standing is welcome.
                </p>
              </div>
            </aside>

            {/* Form / unlocked links */}
            <div className="lg:col-span-8" data-reveal data-reveal-delay="0.12">
              {unlocked ? (
                <div aria-live="polite">
                  <p className="t-label inline-flex items-center gap-2 text-green-glow">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    You&rsquo;re in · Access unlocked
                  </p>
                  <h3 className="t-display mt-5 text-[clamp(32px,4vw,60px)]">
                    {name ? (
                      <>
                        Welcome, <em>{name}</em>.
                      </>
                    ) : (
                      <>
                        Welcome to <em>Amartya</em>.
                      </>
                    )}
                  </h3>
                  <p className="t-body mt-4 max-w-[34rem] text-white/60">
                    Community channels are ready. Start with WhatsApp — that&rsquo;s
                    where announcements and session invites go out.
                  </p>

                  <ul className="mt-10 border-b border-white/15" role="list">
                    {unlockedLinks.map(({ id, label, description, url }, i) => {
                      const isMail = url.startsWith('mailto:');
                      return (
                        <li key={id} className="border-t border-white/15">
                          <a
                            href={url}
                            target={isMail ? undefined : '_blank'}
                            rel={isMail ? undefined : 'noopener noreferrer'}
                            className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-5 py-6 transition-[padding] duration-500 ease-[var(--ease-editorial)] hover:pl-2 sm:gap-x-8"
                          >
                            <span className="t-label text-white/40 transition-colors group-hover:text-green-glow">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span className="min-w-0">
                              <span className="t-display block text-[clamp(24px,2.8vw,40px)] transition-colors duration-300 group-hover:text-green-glow">
                                {label}
                              </span>
                              <span className="mt-1.5 block text-[13.5px] text-white/50">
                                {description}
                              </span>
                            </span>
                            <span
                              aria-hidden="true"
                              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 transition-[transform,border-color,background-color,color] duration-500 ease-[var(--ease-editorial)] group-hover:-rotate-45 group-hover:border-green-glow group-hover:bg-green-glow group-hover:text-ink"
                            >
                              →
                            </span>
                            {!isMail && <span className="sr-only">(opens in new tab)</span>}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="grid grid-cols-1 gap-x-10 gap-y-9 sm:grid-cols-2">
                    <Field id={`${uid}-fullName`} label="Name" error={errors.fullName}>
                      <input
                        id={`${uid}-fullName`}
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        value={values.fullName}
                        onChange={(e) => update('fullName', e.target.value)}
                        aria-invalid={errors.fullName ? true : undefined}
                        aria-describedby={describedBy(`${uid}-fullName`, errors.fullName)}
                        className={`${fieldBase} ${fieldBorder(errors.fullName)}`}
                      />
                    </Field>

                    <Field id={`${uid}-email`} label="Email" error={errors.email}>
                      <input
                        id={`${uid}-email`}
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="roll@ds.study.iitm.ac.in"
                        value={values.email}
                        onChange={(e) => update('email', e.target.value)}
                        aria-invalid={errors.email ? true : undefined}
                        aria-describedby={describedBy(`${uid}-email`, errors.email)}
                        className={`${fieldBase} ${fieldBorder(errors.email)}`}
                      />
                    </Field>

                    <Field id={`${uid}-contact`} label="Phone" error={errors.contact}>
                      <input
                        id={`${uid}-contact`}
                        name="contact"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+91 98765 43210"
                        value={values.contact}
                        onChange={(e) => update('contact', e.target.value)}
                        aria-invalid={errors.contact ? true : undefined}
                        aria-describedby={describedBy(`${uid}-contact`, errors.contact)}
                        className={`${fieldBase} ${fieldBorder(errors.contact)}`}
                      />
                    </Field>

                    <Select
                      id={`${uid}-level`}
                      label="Level"
                      tone="dark"
                      placeholder="Select level"
                      value={values.level}
                      options={LEVEL_OPTIONS}
                      onChange={(v) => update('level', v as SocietyRegistration['level'])}
                      error={errors.level}
                    />

                    <Select
                      id={`${uid}-residentialState`}
                      label="Residential State"
                      tone="dark"
                      placeholder="Select state / UT"
                      value={values.residentialState}
                      options={STATE_OPTIONS}
                      onChange={(v) => update('residentialState', v)}
                      error={errors.residentialState}
                    />

                    <Select
                      id={`${uid}-house`}
                      label="House"
                      tone="dark"
                      placeholder="Select house"
                      value={values.house}
                      options={HOUSE_OPTIONS}
                      onChange={(v) => update('house', v)}
                      error={errors.house}
                    />

                    {/* Single pick, stored as a one-item list so validation and the sheet payload are unchanged. */}
                    <Select
                      id={`${uid}-financeInterests`}
                      label="Finance interest"
                      tone="dark"
                      placeholder="Select an area"
                      value={values.financeInterests[0] ?? ''}
                      options={INTEREST_OPTIONS}
                      onChange={(v) => update('financeInterests', [v])}
                      error={errors.financeInterests}
                    />

                    <Field
                      id={`${uid}-suggestions`}
                      label="Suggestions"
                      hint="Optional"
                      error={errors.suggestions}
                    >
                      <input
                        id={`${uid}-suggestions`}
                        name="suggestions"
                        type="text"
                        placeholder="Topics, sessions, speakers..."
                        value={values.suggestions}
                        onChange={(e) => update('suggestions', e.target.value)}
                        aria-describedby={describedBy(
                          `${uid}-suggestions`,
                          errors.suggestions,
                          true
                        )}
                        className={`${fieldBase} ${fieldBorder()}`}
                      />
                    </Field>
                  </div>

                  {/* Code of Conduct */}
                  <div className="mt-10">
                    <label
                      htmlFor={`${uid}-codeOfConduct`}
                      className="flex cursor-pointer items-start gap-3"
                    >
                      <input
                        id={`${uid}-codeOfConduct`}
                        name="codeOfConduct"
                        type="checkbox"
                        checked={values.codeOfConduct}
                        onChange={(e) => update('codeOfConduct', e.target.checked)}
                        aria-invalid={errors.codeOfConduct ? true : undefined}
                        aria-describedby={
                          errors.codeOfConduct ? `${uid}-codeOfConduct-error` : undefined
                        }
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-green-bright"
                      />
                      <span className="text-[13.5px] leading-snug text-white/60">
                        I agree to the{' '}
                        <a
                          href={`mailto:${siteConfig.contacts.email}?subject=Code%20of%20Conduct%20query`}
                          className="text-white underline decoration-white/30 underline-offset-4 transition-colors hover:text-green-glow hover:decoration-green-glow"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Amartya Code of Conduct
                        </a>{' '}
                        and IITM non-discrimination policy.
                      </span>
                    </label>
                    {errors.codeOfConduct && (
                      <p
                        id={`${uid}-codeOfConduct-error`}
                        className="mt-2 pl-7 text-[13px] text-[#ff8a7a]"
                      >
                        {errors.codeOfConduct}
                      </p>
                    )}
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="mt-6 border-l-2 border-[#ff8a7a] py-1 pl-4 text-[14px] text-[#ff8a7a]"
                    >
                      {formError}
                    </p>
                  )}

                  <div className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="group inline-flex min-h-[58px] cursor-pointer items-center justify-center gap-3 rounded-full bg-green px-9 text-[14px] font-medium tracking-[0.02em] text-white transition-colors duration-500 ease-[var(--ease-editorial)] hover:bg-green-bright focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-glow disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span className="roll">
                        <span>{submitLabel}</span>
                        <span aria-hidden="true">{submitLabel}</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </button>
                    <span className="t-label text-white/40">
                      Shared only with Amartya core team
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  children,
  className = '',
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="t-label text-white/50">
          {label}
        </label>
        {hint && (
          <span id={`${id}-hint`} className="t-label text-white/35">
            {hint}
          </span>
        )}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-[13px] text-[#ff8a7a]">
          {error}
        </p>
      )}
    </div>
  );
}
