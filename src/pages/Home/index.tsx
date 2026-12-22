import { useDarkMode } from '@/lib/theme';
import { ImpactSection } from '@/components/sections/ImpactSection';
import { CollaborationsSection } from '@/components/sections/CollaborationsSection';
import { NewsletterSection } from '@/components/sections/NewsletterSection';
import { newsletter } from '@/config/newsletter';
import { HeroSection } from '@/components/sections/HeroSection';
import { PhilosophySection } from '@/components/sections/PhilosophySection';
import { DomainsSection } from '@/components/sections/DomainsSection';
import { EventsSection } from '@/components/sections/EventsSection';
import { ResourcesSection } from '@/components/sections/ResourcesSection';
import { CommunitySection } from '@/components/sections/CommunitySection';
import { SocialSection } from '@/components/sections/SocialSection';
import { JoinSection } from '@/components/join/JoinSection';
import { BrushReveal } from '@/components/fx/BrushReveal';
import { SEO } from '@/lib/seo';
import { isRouteLive } from '@/config/routes';
import { siteConfig } from '@/config/site';

export default function HomePage() {
  const dark = useDarkMode();
  return (
    <>
      <SEO
        title={`${siteConfig.name} | ${siteConfig.tagline}`}
        description={siteConfig.about.body}
        canonicalPath="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: siteConfig.name,
          url: siteConfig.url,
          email: siteConfig.contacts.email,
          logo: siteConfig.url + '/favicon.svg',
          sameAs: [siteConfig.contacts.instagramUrl, siteConfig.contacts.linkedinUrl, newsletter.publication, newsletter.profile],
        }}
      />
      {/* Subtle cursor brush — home page only, cleared inside circles */}
      <BrushReveal variant={dark ? 'dark' : 'light'} mode="fixed" className="-z-[1]" />
      <HeroSection />
      <PhilosophySection />
      <ImpactSection />
      <DomainsSection />
      <EventsSection />
      {isRouteLive('resources') && <ResourcesSection />}
      <NewsletterSection />
      <CommunitySection />
      <SocialSection />
      <CollaborationsSection />
      <JoinSection />
    </>
  );
}
