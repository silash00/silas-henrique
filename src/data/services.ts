import type { MessageKey } from '../i18n';

/** A link that shows the service in practice: a project or this site. */
export type ServiceExample =
  { href: string; label: string } | { href: string; labelKey: MessageKey };

export type Service = {
  id: string;
  titleKey: MessageKey;
  bodyKey: MessageKey;
  examples: readonly ServiceExample[];
};

export const SERVICES: readonly Service[] = [
  {
    id: 'sites',
    titleKey: 'services.sites.title',
    bodyKey: 'services.sites.body',
    examples: [
      { href: '#projeto-loop', label: 'loöp' },
      { href: '#projeto-jd', label: 'JD Ergonomia' },
    ],
  },
  {
    id: 'commerce',
    titleKey: 'services.commerce.title',
    bodyKey: 'services.commerce.body',
    examples: [
      { href: '#projeto-essencia', label: 'Essência Burguer' },
      { href: '#projeto-icp', label: 'ICP Store' },
    ],
  },
  {
    id: 'automation',
    titleKey: 'services.automation.title',
    bodyKey: 'services.automation.body',
    examples: [{ href: '#projeto-essencia', label: 'Essência Burguer' }],
  },
  {
    id: 'creative',
    titleKey: 'services.creative.title',
    bodyKey: 'services.creative.body',
    examples: [
      { href: '#projeto-loop', label: 'loöp' },
      { href: '#top', labelKey: 'services.thisSite' },
    ],
  },
];
