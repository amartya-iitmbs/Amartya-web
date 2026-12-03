import { HeroSection } from '@/components/sections/HeroSection';
import { PhilosophySection } from '@/components/sections/PhilosophySection';
import { DomainsSection } from '@/components/sections/DomainsSection';
import { EventsSection } from '@/components/sections/EventsSection';
import { ResourcesSection } from '@/components/sections/ResourcesSection';
import { CommunitySection } from '@/components/sections/CommunitySection';
import { JoinSection } from '@/components/join/JoinSection';
import { BrushReveal } from '@/components/fx/BrushReveal';
import { SEO } from '@/lib/seo';
import { siteConfig } from '@/config/site';

export default function HomePage() {
  return (
    <>
      <SEO
        title={`${siteConfig.name} — Where Wealth Becomes Wisdom`}
        description={siteConfig.about.body}
        canonicalPath="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: siteConfig.name,
          url: siteConfig.url,
          email: siteConfig.contacts.email,
          sameAs: [siteConfig.contacts.instagramUrl],
        }}
      />
      {/* Subtle cursor brush — home page only, cleared inside circles */}
      <BrushReveal variant="light" mode="fixed" className="-z-[1]" />
      <HeroSection />
      <PhilosophySection />
      <DomainsSection />
      <EventsSection />
      <ResourcesSection />
      <CommunitySection />
      <JoinSection />
    </>
  );
}
