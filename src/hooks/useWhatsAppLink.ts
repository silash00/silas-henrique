import { pitch } from '../data/pitch';
import { useT } from '../i18n/useT';

/**
 * WhatsApp link with a prefilled first message in the visitor's language,
 * so starting the chat takes one tap and site leads are easy to spot.
 */
export function useWhatsAppLink() {
  const t = useT();
  return `${pitch.whatsapp}?text=${encodeURIComponent(t('whatsapp.message'))}`;
}
