import {
  Cookie, ShieldCheck, BarChart3, XCircle, Settings, Globe,
} from 'lucide-react';
import {
  InfoBlock, InfoBlockGrid,
} from '@/components/layout/InfoPage';
import { LegalPageLayout } from '@/components/layout/LegalPageLayout';
import type { LegalSection } from '@/lib/legal-parser';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Cookie Policy',
  description: 'How SavDown uses cookies and similar technologies, minimally, transparently, and only when needed.',
  path: '/cookies',
});

const essential = [
  { name: 'next-auth.session-token', purpose: 'Keeps you signed in across pages.' },
  { name: 'next-auth.csrf-token', purpose: 'Prevents cross-site request forgery.' },
  { name: 'Rate-limit identifiers', purpose: 'Protects the service from abuse.' },
  { name: 'googtrans', purpose: 'Remembers your language preference (Google Translate).' },
  { name: 'sd_auto_theme', purpose: 'Remembers the Auto theme choice so pages load in the right light or dark mode.' },
  { name: 'sd_ref', purpose: 'Remembers the affiliate link you arrived from, for 30 days.' },
  { name: 'sd_consent', purpose: 'Remembers your cookie choices.' },
];

const notUsed = [
  'Social media tracking pixels',
  'Third-party ad network pixels',
  'Behavioral profiling cookies',
  'Device fingerprinting',
];

export default function CookiesPage() {
  const sections: LegalSection[] = [
    {
      id: 'essential-cookies',
      number: '01',
      icon: <Cookie className="w-5 h-5" />,
      title: 'Essential Cookies',
      blocks: [
        {
          type: 'paragraph',
          text: 'These are required for basic functionality and cannot be turned off. They store no personal data beyond what is necessary for the feature they support.',
        },
        {
          type: 'table',
          headers: ['Cookie', 'Purpose'],
          rows: essential.map((c) => [c.name, c.purpose]),
        },
      ],
    },
    {
      id: 'optional-analytics-and-marketing',
      number: '02',
      icon: <BarChart3 className="w-5 h-5" />,
      title: 'Optional Analytics and Marketing',
      blocks: [
        {
          type: 'paragraph',
          text: 'If you allow analytics, we use Google Analytics 4 (through Google Tag Manager), Vercel Analytics, Vercel Speed Insights and Ahrefs to understand which tools and pages are used most. If you allow marketing, Google Analytics also uses Google Signals, which adds demographic and interest reports based on people signed in to Google and can link to Google Ads audiences. These services set their own cookies or similar storage, and none of them runs until you choose Accept All or turn a category on in Cookie Settings.',
        },
        {
          type: 'custom',
          content: (
            <InfoBlockGrid cols={3}>
              <InfoBlock
                icon={<BarChart3 className="w-5 h-5" />}
                tile="bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400"
                title="Measured, not profiled"
                description="We look at visits, popular tools and page performance. Reports use pseudonymous identifiers, never your name or email."
              />
              <InfoBlock
                icon={<Settings className="w-5 h-5" />}
                tile="bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-warning"
                title="Opt out anytime"
                description="Turn categories off from Cookie Settings in the footer. Your choice is remembered for six months, then we ask again."
              />
              <InfoBlock
                icon={<ShieldCheck className="w-5 h-5" />}
                tile="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
                title="Off until you allow it"
                description="Analytics and marketing tags are blocked until you say yes. Reject All keeps them off."
              />
            </InfoBlockGrid>
          ),
        },
      ],
    },
    {
      id: 'what-we-do-not-use',
      number: '03',
      icon: <XCircle className="w-5 h-5" />,
      title: 'What We Do Not Use',
      blocks: [
        {
          type: 'list',
          items: notUsed,
        },
      ],
    },
    {
      id: 'your-choices',
      number: '04',
      icon: <Settings className="w-5 h-5" />,
      title: 'Your Choices',
      blocks: [
        {
          type: 'custom',
          content: (
            <InfoBlockGrid cols={2}>
              <InfoBlock
                icon={<Settings className="w-5 h-5" />}
                tile="bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400"
                title="Browser controls"
                description="You can clear cookies at any time through your browser settings. Note that clearing essential cookies will sign you out."
              />
              <InfoBlock
                icon={<Cookie className="w-5 h-5" />}
                tile="bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
                title="Cookie banner"
                description="The first time you visit, a banner explains what we use and lets you Accept All, Reject All or choose categories. Cookie Settings in the footer reopens it at any time."
              />
            </InfoBlockGrid>
          ),
        },
      ],
    },
  ];

  return (
    <LegalPageLayout
      breadcrumb="Cookie Disclaimer"
      title={<>Cookie <span className="text-gradient">Policy.</span></>}
      description="Cookies are small text files stored on your device when you visit a website. SavDown uses only the cookies needed for the service to work, and adds analytics or advertising features only when you allow them."
      updated="November 2026"
      highlights={['Minimal cookies', 'Opt-out anytime', 'Consent first']}
      sections={sections}
    />
  );
}


