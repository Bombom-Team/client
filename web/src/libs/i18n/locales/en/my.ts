import type { Translation } from '../../types';
import type { KO_MY } from '../ko/my';

export const EN_MY: Translation<typeof KO_MY> = {
  title: 'My page',
  tabs: {
    profile: 'My info',
    readingActivity: 'Reading activity',
    challenges: 'My challenges',
    newsletters: 'Subscriptions',
    rewards: 'Gifts',
    notification: 'Notification settings',
  },
  profile: {
    nickname: 'Nickname',
    nicknamePlaceholder: 'Enter 2 to 10 characters',
    email: 'Email',
    birthDate: 'Date of birth',
    birthDateRequired: 'Please enter your date of birth',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    none: 'Prefer not to say',
    update: 'Save',
    updated: 'Your profile has been updated.',
    updateFailed: "We couldn't update your profile.",
    withdraw: 'Delete account',
    withdrawConfirm:
      'Deleting your account removes all of your information. Do you really want to delete your account?',
    withdrawFailed: "We couldn't delete your account. Please try again.",
    privacyPolicy: 'Privacy Policy',
  },
  subscriptions: {
    noticeLabel: 'About subscriptions',
    notice:
      'A subscription appears here automatically once the first newsletter (or welcome email) arrives.',
    empty: "You're not subscribed to any newsletters.",
    unsubscribing: 'Unsubscribing...',
    unsubscribeManually: 'Unsubscribe manually',
    removeFromList: 'Unsubscribed (remove from list)',
    unsubscribeUnsupported: "Unsubscribing isn't supported",
    unsubscribe: 'Unsubscribe',
    unsubscribed: "You've been unsubscribed.",
    unsubscribeFailed: "We couldn't unsubscribe you. Please try again.",
    keep: 'No, keep it',
    modal: {
      unsubscribe: {
        title: 'Unsubscribe from this newsletter?',
        description:
          "If you unsubscribe, you won't receive\nnew issues of this newsletter.",
        confirm: 'Yes, unsubscribe',
      },
      remove: {
        title: 'Did you finish unsubscribing?',
        description:
          'If you remove it from the list without unsubscribing,\nthe newsletter may keep arriving.',
        confirm: 'Yes, I unsubscribed',
      },
    },
  },
  rewards: {
    title: 'Gifts',
    loading: 'Loading your gifts.',
    empty: "You haven't received any gifts yet.",
    couponAlt: 'Event coupon',
    issuedAt: 'Issued {{date}}',
  },
  notification: {
    permissionRequired:
      'To receive notifications, allow notification permission in the app settings.',
    openSettings: 'Open app settings',
    accountLinked: '* Notification settings are linked to your account.',
    globalUpdateFailed:
      "We couldn't update your notification settings. Please try again.",
    categoryUpdateFailed:
      "We couldn't update the {{category}} notification setting. Please try again.",
    settings: {
      article: {
        label: 'Article notifications',
        hint: 'When a new article arrives',
      },
      event: {
        label: 'Event notifications',
        hint: 'Events and promotions',
      },
      challengeStart: {
        label: 'Challenge start notifications',
        hint: 'When a challenge starts',
      },
      challengeTodoReminder: {
        label: 'Challenge reminders',
        hint: "Reminders for today's challenge goal",
      },
      inquiryMessageArrival: {
        label: '1:1 chat support notifications',
        hint: 'When you get a reply to your inquiry',
      },
    },
  },
};
