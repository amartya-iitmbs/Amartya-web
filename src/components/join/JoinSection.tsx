import { useEffect, useId, useState } from 'react';
import { ArrowUpRight, Check, Lock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { InstagramIcon } from '@/components/ui/Icons';
import { MessageCircle, Calendar, Mail } from 'lucide-react';
import { siteConfig } from '@/config/site';
import {
  EMPTY_REGISTRATION,
  IITM_LEVELS,
  IITM_PROGRAMS,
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
                    that&rsquo;s where announcements go out.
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
                    <Field
                      id={`${uid}-fullName`}
                      label="Full name"
                      error={errors.fullName}
                      className="sm:col-span-2"
                    >
                      <input
                        id={`${uid}-fullName`}
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        placeholder="Ananya Sharma"
                        value={values.fullName}
                        onChange={(e) => update('fullName', e.target.value)}
                        className={`${fieldBase} ${
                          errors.fullName ? 'border-danger-600' : 'border-hairline'
                        }`}
                      />
                    </Field>

                    <Field
                      id={`${uid}-studentId`}
                      label="Student ID"
                      hint="e.g. 23f1001234"
                      error={errors.studentId}
                    >
                      <input
                        id={`${uid}-studentId`}
                        name="studentId"
                        type="text"
                        placeholder="23f1001234"
                        value={values.studentId}
                        onChange={(e) => update('studentId', e.target.value)}
                        className={`${fieldBase} ${
                          errors.studentId ? 'border-danger-600' : 'border-hairline'
                        }`}
                      />
                    </Field>

                    <Field
                      id={`${uid}-email`}
                      label="Email"
                      error={errors.email}
                    >
                      <input
                        id={`${uid}-email`}
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@study.iitm.ac.in"
                        value={values.email}
                        onChange={(e) => update('email', e.target.value)}
                        className={`${fieldBase} ${
                          errors.email ? 'border-danger-600' : 'border-hairline'
                        }`}
                      />
                    </Field>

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
                        style={{
                          backgroundImage:
                            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233d5a5e' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
                        }}
                      >
                        <option value="">Select level</option>
                        {IITM_LEVELS.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field
                      id={`${uid}-program`}
                      label="Programme"
                      error={errors.program}
                    >
                      <select
                        id={`${uid}-program`}
                        name="program"
                        value={values.program}
                        onChange={(e) =>
                          update(
                            'program',
                            e.target.value as SocietyRegistration['program']
                          )
                        }
                        className={`${fieldBase} appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10 ${
                          errors.program ? 'border-danger-600' : 'border-hairline'
                        } ${values.program ? 'text-default' : 'text-subtle-ink'}`}
                        style={{
                          backgroundImage:
                            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233d5a5e' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
                        }}
                      >
                        <option value="">Select programme</option>
                        {IITM_PROGRAMS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>

                  {/* Consent */}
                  <div className="mt-6">
                    <label
                      htmlFor={`${uid}-consent`}
                      className="flex items-start gap-3 cursor-pointer"
                    >
                      <input
                        id={`${uid}-consent`}
                        name="consent"
                        type="checkbox"
                        checked={values.consent}
                        onChange={(e) => update('consent', e.target.checked)}
                        className="mt-0.5 h-5 w-5 shrink-0 rounded-md border-hairline accent-teal-700 focus:ring-2 focus:ring-focus/40"
                      />
                      <span className="text-[14px] text-muted leading-relaxed">
                        Amartya can store these details to manage membership and
                        tell me about sessions. I can ask for them to be removed
                        at any time.
                      </span>
                    </label>
                    {errors.consent && (
                      <p className="mt-2 text-[13px] text-danger-600">
                        {errors.consent}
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
                      Shared only with the Amartya core team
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
      {/* The hint sits beside the label, not inside it, so the field's
          accessible name stays exactly the label text. */}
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
