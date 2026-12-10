import type { MessageKey } from '../i18n';

export type Service = {
  id: string;
  titleKey: MessageKey;
  bodyKey: MessageKey;
  /** Project anchors that show this service in practice. */
  examples: readonly { id: string; label: string }[];
};

export const SERVICES: readonly Service[] = [
  {
    id: 'sites',
    titleKey: 'services.sites.title',
    bodyKey: 'services.sites.body',
    examples: [
      { id: 'loop', label: 'loöp' },
      { id: 'jd', label: 'JD Ergonomia' },
    ],
  },
  {
    id: 'commerce',
    titleKey: 'services.commerce.title',
    bodyKey: 'services.commerce.body',
    examples: [
      { id: 'essencia', label: 'Essência Burguer' },
      { id: 'icp', label: 'ICP Store' },
    ],
  },
  {
    id: 'automation',
    titleKey: 'services.automation.title',
    bodyKey: 'services.automation.body',
    examples: [{ id: 'essencia', label: 'Essência Burguer' }],
  },
];
