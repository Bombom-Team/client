import type { Translation } from '../../types';
import type { KO_COMPONENTS } from '../ko/components';

export const EN_COMPONENTS: Translation<typeof KO_COMPONENTS> = {
  appInstallPrompt: {
    logoAlt: 'BomBom logo',
    title: 'One tap in the app!',
    subtitle: 'Log in the easy way',
    openApp: 'Open in the app',
    stayOnWeb: 'Stay on mobile web',
  },
  carousel: {
    region: 'Banner slides',
    prev: 'Previous slide',
    next: 'Next slide',
    slidePosition: 'Slide {{current}} of {{total}}',
  },
  pagination: {
    prev: 'Previous page',
    next: 'Next page',
  },
  search: {
    label: 'Search',
  },
  imageInfoCard: {
    imageAlt: '{{title}} newsletter image',
  },
  pageError: {
    title: 'Something went wrong',
    description: 'An unexpected error occurred.',
    retryHint: 'Please try again in a moment.',
    refresh: 'Refresh',
  },
  requireLogin: {
    title: 'Log in to continue',
    lead: 'Please log in to use this page.',
    support: 'Discover even more of what BomBom has to offer!',
    start: 'Get started with BomBom',
  },
  inquiry: {
    back: 'Go back',
    close: 'Close support chat',
    home: 'Home',
    chat: 'Chat',
    chatUnread: 'Chat (unread messages)',
    unreadNotice: 'You have a new reply!',
    closeNotice: 'Dismiss',
    greeting: 'Hi, this is BomBom.',
    greetingDetail: 'Let us know if you have questions or run into any issues.',
    start: 'Contact us',
    faq: 'View FAQ',
    responseTime:
      'Open weekdays 10:00–18:00 (KST). We usually reply within 1 business day.',
  },
};
