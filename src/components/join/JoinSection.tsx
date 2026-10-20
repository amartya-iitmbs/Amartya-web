import { useEffect, useId, useState } from 'react';
import { ArrowUpRight, Check, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { InstagramIcon } from '@/components/ui/Icons';
import { MessageCircle, Calendar, Mail } from 'lucide-react';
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
    Icon: MessageCircle,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    description: 'Announcements and society life',
    url: siteConfig.contacts.instagramUrl,
    Icon: InstagramIcon,
  },
  {
    id: 'bootcamp',
    label: 'Bootcamp schedule',
    description: 'Curriculum, timeline and session archive',
    url: siteConfig.contacts.bootcampScheduleUrl,
    Icon: Calendar,
  },
  {
    id: 'email',
    label: 'Email the core team',
    description: 'Collaborations, speakers and contributions',
    url: `mailto:${siteConfig.contacts.email}`,
    Icon: Mail,
  },
];

const fieldBase =
  'w-full rounded-2xl border bg-paper px-4 py-3 text-[15px] text-default placeholder:text-subtle-ink transition-colors focus:outline-none focus:ring-2 focus:ring-focus/40 focus:border-teal-500';

const selectStyle = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233d5a5e' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
};

export function JoinSection() {
  const uid = useId();
  const [values, setValues] = useState<SocietyRegistration>(EMPTY_REGISTRATION);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [name, setName] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (hasRegistered()) {
      setUnlocked(true);
      setName(getRegisteredName());
    }
  }, []);

  function update<K extends keyof SocietyRegistration>(
    key: K,
    value: SocietyRegistration[K]
  ) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key as keyof RegistrationErrors]) {
      setErrors((e) => ({ ...e, [key]: undefined }));
    }
  }

  function toggleInterest(interest: string) {
    const exists = values.financeInterests.includes(interest);
    const updated = exists
      ? values.financeInterests.filter((item) => item !== interest)
      : [...values.financeInterests, interest];
    update('financeInterests', updated);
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

  return (
    <section
      id="join"
      className="relative w-screen ml-[calc(50%-50vw)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Pitch */}
          <div className="lg:col-span-5" data-reveal>
            <h2
              className="font-display font-normal text-default leading-[1.02] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(1.625rem, 2.9vw, 2.375rem)' }}
            >
              Join the society
            </h2>
            <p className="mt-5 text-[16px] text-muted leading-relaxed max-w-[42ch]">
              Tell us who you are and we&rsquo;ll open the doors: the WhatsApp
              community, the bootcamp archive and everything else we run. One
              form, once.
            </p>
            <p className="mt-6 text-[15px] text-subtle-ink leading-relaxed max-w-[40ch]">
              No prior finance background needed. Curiosity and commitment matter
              more.
            </p>

            <div className="mt-8 rounded-2xl border border-hairline bg-paper/60 p-5 backdrop-blur-xs">
              <div className="flex items-center gap-2.5 text-[13px] font-medium text-teal-700">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>IIT Madras Non-Discrimination Policy</span>
              </div>
              <p className="mt-2 text-[13px] text-muted leading-relaxed">
                Amartya strictly adheres to IITM&rsquo;s code of conduct and
                equality principles. Every student in good standing is welcome.
              </p>
            </div>
          </div>

          {/* Form / unlocked links */}
          <div className="lg:col-span-7 w-full" data-reveal data-reveal-delay="0.12">
            <div className="rounded-[1.75rem] border border-hairline bg-paper/90 backdrop-blur-sm p-6 sm:p-9 shadow-[0_18px_50px_-20px_rgb(11_46_51_/_0.22)]">
              {unlocked ? (
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-mint-100 border border-teal-500/30 px-3 py-1 text-[13px] font-medium text-teal-700">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    You&rsquo;re in
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl text-default mt-5 mb-2">
                    {name ? `Welcome, ${name}.` : 'Welcome to Amartya.'}
                  </h3>
                  <p className="text-muted text-[15px] mb-7">
                    Here is everything the society runs. Start with WhatsApp —
                    that&rsquo;s where announcements and session invites go out.
                  </p>

                  <ul className="flex flex-col gap-3" role="list">
                    {unlockedLinks.map(({ id, label, description, url, Icon }) => (
                      <li key={id}>
                        <a
                          href={url}
                          target={url.startsWith('mailto:') ? undefined : '_blank'}
                          rel={
                            url.startsWith('mailto:')
                              ? undefined
                              : 'noopener noreferrer'
                          }
                          className="group flex items-center gap-4 rounded-2xl border border-hairline bg-paper px-4 py-3.5 transition-all duration-200 hover:border-teal-500/50 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgb(11_46_51_/_0.2)]"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mint-100 text-teal-700">
                            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[15px] font-semibold text-default">
                              {label}
                            </span>
                            <span className="block text-[13px] text-muted truncate">
                              {description}
                            </span>
                          </span>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0 text-subtle-ink transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal-700"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Full Name */}
                    <Field
                      id={`${uid}-fullName`}
                      label="Name"
                      error={errors.fullName}
                      className="sm:col-span-2"
                    >
                      <input
                        id={`${uid}-fullName`}
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        value={values.fullName}
                        onChange={(e) => update('fullName', e.target.value)}
                        className={`${fieldBase} ${
                          errors.fullName ? 'border-danger-600' : 'border-hairline'
                        }`}
                      />
                    </Field>

                    {/* Student Email */}
                    <Field
                      id={`${uid}-email`}
                      label="Email"
                      error={errors.email}
                      className="sm:col-span-2"
                    >
                      <input
                        id={`${uid}-email`}
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="xxxxxxxxxx@ds.study.iitm.ac.in"
                        value={values.email}
                        onChange={(e) => update('email', e.target.value)}
                        className={`${fieldBase} ${
                          errors.email ? 'border-danger-600' : 'border-hairline'
                        }`}
                      />
                    </Field>

                    {/* Contact (WhatsApp) */}
                    <Field
                      id={`${uid}-contact`}
                      label="Phone"
                      error={errors.contact}
                    >
                      <input
                        id={`${uid}-contact`}
                        name="contact"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+91 98765 43210"
                        value={values.contact}
                        onChange={(e) => update('contact', e.target.value)}
                        className={`${fieldBase} ${
                          errors.contact ? 'border-danger-600' : 'border-hairline'
                        }`}
                      />
                    </Field>

                    {/* Level */}
                    <Field
                      id={`${uid}-level`}
                      label="Level"
                      error={errors.level}
                    >
                      <select
                        id={`${uid}-level`}
                        name="level"
                        value={values.level}
                        onChange={(e) =>
                          update('level', e.target.value as SocietyRegistration['level'])
                        }
                        className={`${fieldBase} appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10 ${
                          errors.level ? 'border-danger-600' : 'border-hairline'
                        } ${values.level ? 'text-default' : 'text-subtle-ink'}`}
                        style={selectStyle}
                      >
                        <option value="">Select your level</option>
                        {IITM_LEVELS.map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {lvl}
                          </option>
                        ))}
                      </select>
                    </Field>

                    {/* Residential State */}
                    <Field
                      id={`${uid}-residentialState`}
                      label="Residential State"
                      error={errors.residentialState}
                    >
                      <select
                        id={`${uid}-residentialState`}
                        name="residentialState"
                        value={values.residentialState}
                        onChange={(e) => update('residentialState', e.target.value)}
                        className={`${fieldBase} appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10 ${
                          errors.residentialState ? 'border-danger-600' : 'border-hairline'
                        } ${values.residentialState ? 'text-default' : 'text-subtle-ink'}`}
                        style={selectStyle}
                      >
                        <option value="">Select state / UT</option>
                        {RESIDENTIAL_STATES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </Field>

                    {/* House */}
                    <Field
                      id={`${uid}-house`}
                      label="House"
                      error={errors.house}
                    >
                      <select
                        id={`${uid}-house`}
                        name="house"
                        value={values.house}
                        onChange={(e) => update('house', e.target.value)}
                        className={`${fieldBase} appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10 ${
                          errors.house ? 'border-danger-600' : 'border-hairline'
                        } ${values.house ? 'text-default' : 'text-subtle-ink'}`}
                        style={selectStyle}
                      >
                        <option value="">Select your house</option>
                        {IITM_HOUSES.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>

                  {/* Areas of interest in finance */}
                  <div className="mt-6">
                    <div className="mb-2.5">
                      <label className="text-[14px] font-medium text-default">
                        Finance interests
                      </label>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {FINANCE_INTERESTS.map((interest) => {
                        const selected = values.financeInterests.includes(interest);
                        return (
                          <button
                            key={interest}
                            type="button"
                            onClick={() => toggleInterest(interest)}
                            className={`cursor-pointer rounded-xl px-3.5 py-2 text-[13px] font-medium transition-all duration-150 border ${
                              selected
                                ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                                : 'bg-paper text-muted border-hairline hover:border-teal-500/50 hover:text-default'
                            }`}
                          >
                            {selected ? `✓ ${interest}` : interest}
                          </button>
                        );
                      })}
                    </div>
                    {errors.financeInterests && (
                      <p className="mt-2 text-[13px] text-danger-600">
                        {errors.financeInterests}
                      </p>
                    )}
                  </div>

                  {/* Suggestions / Expectations */}
                  <div className="mt-6">
                    <Field
                      id={`${uid}-suggestions`}
                      label="Any suggestions or expectations from the society?"
                      hint="Optional"
                      error={errors.suggestions}
                    >
                      <textarea
                        id={`${uid}-suggestions`}
                        name="suggestions"
                        rows={3}
                        placeholder="Topics you'd like covered, projects, study sessions, speaker suggestions..."
                        value={values.suggestions}
                        onChange={(e) => update('suggestions', e.target.value)}
                        className={`${fieldBase} resize-none`}
                      />
                    </Field>
                  </div>

                  {/* Code of Conduct */}
                  <div className="mt-6">
                    <label
                      htmlFor={`${uid}-codeOfConduct`}
                      className="flex items-start gap-3 cursor-pointer"
                    >
                      <input
                        id={`${uid}-codeOfConduct`}
                        name="codeOfConduct"
                        type="checkbox"
                        checked={values.codeOfConduct}
                        onChange={(e) => update('codeOfConduct', e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded accent-teal-700 focus:ring-2 focus:ring-focus/40"
                      />
                      <span className="text-[13px] text-muted leading-snug">
                        I agree to the{' '}
                        <a
                          href={`mailto:${siteConfig.contacts.email}?subject=Code%20of%20Conduct%20query`}
                          className="text-link underline-offset-2 hover:underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Amartya Code of Conduct
                        </a>{' '}
                        and IITM non-discrimination policy.
                      </span>
                    </label>
                    {errors.codeOfConduct && (
                      <p className="mt-1.5 text-[13px] text-danger-600">
                        {errors.codeOfConduct}
                      </p>
                    )}
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="mt-5 rounded-xl bg-danger-600/10 px-4 py-3 text-[14px] text-danger-600"
                    >
                      {formError}
                    </p>
                  )}

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <Button type="submit" size="lg" disabled={submitting}>
                      {submitting ? 'Opening the doors…' : 'Get the links'}
                    </Button>
                    <span className="inline-flex items-center gap-1.5 text-[13px] text-subtle-ink">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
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
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[14px] font-medium text-default">
          {label}
        </label>
        {hint && (
          <span id={`${id}-hint`} className="text-[12px] text-subtle-ink">
            {hint}
          </span>
        )}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-danger-600">
          {error}
        </p>
      )}
    </div>
  );
}
