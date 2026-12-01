import type { routing } from '@/i18n/routing';
import type messages from '../messages/fr.json';

declare module 'next-intl' {
  // The interface name and its keys are fixed by next-intl.
  /* eslint-disable @typescript-eslint/naming-convention */
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
  /* eslint-enable @typescript-eslint/naming-convention */
}
