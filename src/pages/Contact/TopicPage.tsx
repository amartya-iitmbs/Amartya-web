import { useId, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { ArrowLeft, Info } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { Field, SelectInput, TextArea, TextInput } from '@/components/ui/FormField';
import { PageHeader } from '@/components/ui/PageHeader';
import { SEO } from '@/lib/seo';
import { siteConfig } from '@/config/site';
import { findContactTopic, type ContactTopic } from '@/content/contact';
import {
  buildContactEmail,
  toGmailUrl,
  toMailtoUrl,
  validateContact,
  type ContactValues,
} from '@/lib/contactEmail';
import { EmailCard } from './EmailCard';

export default function ContactTopicPage() {
  const { topic: slug } = useParams();
  const topic = findContactTopic(slug);
  if (!topic) return <Navigate to="/contact" replace />;
  return <TopicForm key={topic.slug} topic={topic} />;
}

function TopicForm({ topic }: { topic: ContactTopic }) {
  const uid = useId();
  const to = siteConfig.contacts.societyEmail;
  const [values, setValues] = useState<ContactValues>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [opened, setOpened] = useState(false);

  function set(id: string, value: string) {
    setValues((v) => ({ ...v, [id]: value }));
    if (errors[id]) {
      setErrors((e) => {
        const next = { ...e };
        delete next[id];
        return next;
      });
    }
  }

  function send(channel: 'mail' | 'gmail') {
    const found = validateContact(topic, values);
    setErrors(found);
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      document.getElementById(`${uid}-${firstInvalid}`)?.focus();
      return;
    }

    const email = buildContactEmail(topic, values, to);
    if (channel === 'gmail') {
      window.open(toGmailUrl(email), '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = toMailtoUrl(email);
    }
    setOpened(true);
  }

  return (
    <>
      <SEO
        title={`${topic.title} | Amartya Finance Society`}
        description={topic.intro}
        canonicalPath={topic.path}
      />

      <PageHeader title={topic.title} intro={topic.intro} />

      <Container as="section">
        <div className="pb-24 md:pb-32 -mt-8">
          <Link
            to="/contact"
            className="mb-6 inline-flex items-center gap-2 text-[14px] font-medium text-muted hover:text-default"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All contact options
          </Link>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <form
              className="lg:col-span-7"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                send('mail');
              }}
              data-reveal
            >
              <div className="rounded-[1.75rem] border border-hairline bg-paper/90 p-6 shadow-[0_18px_50px_-20px_rgb(11_46_51_/_0.22)] backdrop-blur-sm sm:p-9">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {topic.fields.map((f) => {
                    const id = `${uid}-${f.id}`;
                    const invalid = Boolean(errors[f.id]);
                    return (
                      <Field
                        key={f.id}
                        id={id}
                        label={f.label}
                        optional={!f.required}
                        error={errors[f.id]}
                        className={f.wide ? 'sm:col-span-2' : ''}
                      >
                        {f.type === 'textarea' ? (
                          <TextArea
                            id={id}
                            rows={f.id === 'host' ? 3 : 5}
                            value={values[f.id] ?? ''}
                            onChange={(e) => set(f.id, e.target.value)}
                            invalid={invalid}
                          />
                        ) : f.type === 'select' ? (
                          <SelectInput
                            id={id}
                            value={values[f.id] ?? ''}
                            onChange={(e) => set(f.id, e.target.value)}
                            invalid={invalid}
                            className={values[f.id] ? 'text-default' : 'text-subtle-ink'}
                          >
                            <option value="">Select…</option>
                            {f.options?.map((o) => (
                              <option key={o} value={o}>
                                {o}
                              </option>
                            ))}
                          </SelectInput>
                        ) : (
                          <TextInput
                            id={id}
                            type="text"
                            placeholder={f.placeholder}
                            value={values[f.id] ?? ''}
                            onChange={(e) => set(f.id, e.target.value)}
                            invalid={invalid}
                          />
                        )}
                      </Field>
                    );
                  })}
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Button type="submit" size="lg">
                    Open in email app
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    onClick={() => send('gmail')}
                  >
                    Open in Gmail
                  </Button>
                </div>

                {opened && (
                  <p
                    role="status"
                    className="mt-5 flex items-start gap-2.5 rounded-xl bg-mist px-4 py-3 text-[13.5px] leading-relaxed text-muted"
                  >
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    <span>
                      Your draft is ready. Review it and press send in your mail app. If
                      nothing opened, use Gmail or copy the address on the right.
                    </span>
                  </p>
                )}
              </div>
            </form>

            <aside className="flex flex-col gap-5 lg:col-span-5" data-reveal data-reveal-delay="0.12">
              <EmailCard email={to} />

              <div className="rounded-2xl border border-hairline bg-mist/70 p-6">
                <h2 className="font-display text-[1.125rem] text-default">What helps</h2>
                <ul className="mt-3 flex flex-col gap-2.5" role="list">
                  {topic.tips.map((tip) => (
                    <li key={tip} className="flex gap-3 text-[14.5px] leading-relaxed text-muted">
                      <span
                        className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500"
                        aria-hidden="true"
                      />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </Container>
    </>
  );
}
