import type { Translation } from '../../types';
import type { KO_SYSTEM } from '../ko/system';

export const EN_SYSTEM: Translation<typeof KO_SYSTEM> = {
  notFound: {
    title: 'Page not found',
    description: 'The page you’re looking for may have been removed,',
    descriptionDetail: 'or the address may be incorrect.',
    goHome: 'Back to home',
  },
  maintenance: {
    imageAlt: 'Under maintenance',
    title: 'We’re under maintenance',
    description: 'We’re working on improvements to serve you better.',
    descriptionDetail: 'We’ll be back shortly. Thanks for your patience.',
    contact: '✉️ Email us',
    contactHint: 'For urgent inquiries,',
    contactHintDetail: 'please contact us by email.',
  },
};
