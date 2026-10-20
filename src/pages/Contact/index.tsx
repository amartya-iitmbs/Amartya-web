import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { SEO } from '@/lib/seo';
import { siteConfig } from '@/config/site';
import { contactOptions } from '@/content/contact';
import { EmailCard } from './EmailCard';

export default function ContactPage() {
  return (
    <>
      <SEO
        title="Contact | Amartya Finance Society"
        description="Collaborate with Amartya, propose an event, share a suggestion, or join the society."
        canonicalPath="/contact"
      />

      <PageHeader
        title="Get in touch"
        intro="Pick what you are here for. Each option goes to the right place."
      />

      <Container as="section">
        <div className="pb-24 md:pb-32 -mt-8">
          <ul
            className="grid grid-cols-1 gap-5 md:grid-cols-2"
            role="list"
            data-reveal-group
          >
            {contactOptions.map(({ label, blurb, path, icon: Icon }) => (
              <li key={path} data-reveal>
                <Link to={path} className="group block h-full no-underline">
                  <Card interactive className="flex h-full items-start gap-5 p-7">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint-100 text-teal-700">
                      <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[1.25rem] leading-snug text-default">
                        {label}
                      </span>
                      <span className="mt-1.5 block text-[15px] leading-relaxed text-muted">
                        {blurb}
                      </span>
                    </span>
                    <ArrowRight
                      className="mt-1.5 h-5 w-5 shrink-0 text-subtle-ink transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-teal-700"
                      aria-hidden="true"
                    />
                  </Card>
                </Link>
              </li>
            ))}
          </ul>

          <EmailCard
            email={siteConfig.contacts.societyEmail}
            className="mx-auto mt-10 max-w-[34rem]"
          />
        </div>
      </Container>
    </>
  );
}
