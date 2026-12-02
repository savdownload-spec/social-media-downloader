import type { ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { BusinessDetails } from '@/config/compliance';
import type { LegalSection } from '@/lib/legal-parser';
import { InfoPageHero, InfoCallout } from '@/components/layout/InfoPage';
import { Container } from '@/components/layout/Container';
import { BusinessContact } from '@/components/layout/BusinessContact';
import { LegalSidebar } from '@/components/layout/LegalSidebar';
import { LegalSectionCard } from '@/components/layout/LegalSectionCard';

interface LegalPageLayoutProps {
  breadcrumb: string;
  title: ReactNode;
  description: string;
  updated: string;
  highlights: string[];
  sections: LegalSection[];
  business?: BusinessDetails;
}

export function LegalPageLayout({
  breadcrumb,
  title,
  description,
  updated,
  highlights,
  sections,
  business,
}: LegalPageLayoutProps) {
  return (
    <>
      <InfoPageHero
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: breadcrumb }]}
        eyebrow="Legal"
        title={title}
        description={description}
        meta={`Last updated: ${updated}`}
        highlights={highlights.map((label) => ({
          icon: <CheckCircle2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />,
          label,
        }))}
      />

      <Container className="py-12 md:py-16">
        <div className="grid md:grid-cols-[240px_1fr] gap-8 lg:gap-12">
          <LegalSidebar
            sections={sections.map((s) => ({
              id: s.id,
              icon: s.icon,
              title: s.title,
            }))}
          />
          
          <div className="space-y-6 md:space-y-8">
            {sections.map((section) => (
              <LegalSectionCard key={section.id} section={section} />
            ))}
            
            {business && (
              <div className="mt-12">
                <BusinessContact business={business} />
              </div>
            )}
          </div>
        </div>
      </Container>

      <InfoCallout
        title="Need help with this policy?"
        body="Our support team can answer questions about your account, a digital purchase, or the information above."
        cta={{ label: 'Contact Us', href: '/contact' }}
      />
    </>
  );
}
