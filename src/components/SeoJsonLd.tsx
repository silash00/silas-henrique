import { pitch } from '../data/pitch';
import { SERVICES } from '../data/services';
import { useLocale } from '../context/useLocale';
import { useT } from '../i18n/useT';
import { pathForLocale, SITE_URL } from '../i18n';

const PERSON_ID = `${SITE_URL}/#person`;

/**
 * Structured data for search engines and AI assistants. It is part of the
 * prerendered HTML, so crawlers that don't run JavaScript still read it.
 */
export default function SeoJsonLd() {
  const { locale } = useLocale();
  const t = useT();
  const pageUrl = `${SITE_URL}${pathForLocale(locale)}`;

  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': PERSON_ID,
        name: pitch.name,
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/images/silas-240.jpg`,
        jobTitle: 'Front-End & Creative Developer',
        description: t('hero.intro'),
        email: `mailto:${pitch.email}`,
        address: { '@type': 'PostalAddress', addressCountry: 'BR' },
        knowsLanguage: ['pt-BR', 'en'],
        knowsAbout: [
          ...SERVICES.map((s) => t(s.titleKey)),
          'React',
          'TypeScript',
          'Next.js',
          'GSAP',
          'Three.js',
        ],
        // Profiles that identify the person; a chat link (wa.me) is not one
        sameAs: [pitch.linkedin, pitch.github],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: pitch.name,
        inLanguage: ['pt-BR', 'en-US'],
        publisher: { '@id': PERSON_ID },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${pageUrl}#page`,
        url: pageUrl,
        name: t('seo.title'),
        description: t('seo.description'),
        inLanguage: locale,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: { '@id': PERSON_ID },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // `<` escaped so copy can never close the script tag early
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
