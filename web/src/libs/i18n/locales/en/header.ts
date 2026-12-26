import type { Translation } from '../../types';
import type { KO_HEADER } from '../ko/header';

export const EN_HEADER: Translation<typeof KO_HEADER> = {
  nav: {
    today: 'Today',
    storage: 'Library',
    ranking: 'Ranking',
    challenge: 'Challenge',
    blog: 'Blog',
    recommend: 'Explore',
    my: 'My page',
  },
  footer: {
    brand: 'BomBom',
    description: 'A newsletter reading platform to read, note, and keep',
    privacyPolicy: 'Privacy Policy',
    contact: 'Contact the team: {{email}}',
  },
  back: 'Go back',
  login: 'Log in',
  inquiry: '1:1 chat support',
  inquiryUnread: '1:1 chat support (unread messages)',
  profile: {
    logoutFailed: 'Failed to log out.',
    emailCopied: 'Email copied.',
    emailTitle: 'Your BomBom subscription email',
    myInfo: 'My info',
    readingActivity: 'Reading activity',
    subscribedNewsletters: 'Subscriptions',
    giftBox: 'Gifts',
    notificationSettings: 'Notification settings',
    support: 'Help center',
    supportUnread: 'Help center (unread messages)',
    menuUnread: 'Profile menu (unread messages)',
    logout: 'Log out',
  },
};
