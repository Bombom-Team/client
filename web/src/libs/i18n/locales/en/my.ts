import type { Translation } from '../../types';
import type { KO_MY } from '../ko/my';

export const EN_MY: Translation<typeof KO_MY> = {
  title: 'My page',
  tabs: {
    profile: 'My info',
    readingActivity: 'My reading activity',
    challenges: 'My challenges',
    newsletters: 'Subscriptions',
    rewards: 'Gifts',
    notification: 'Notification settings',
  },
  hub: {
    emailCopy: 'Copy',
    stats: {
      streak: 'Streak',
      monthlyRead: 'Read this month',
      shield: 'Shields',
      days_one: '{{count}} day',
      days_other: '{{count}} days',
      count_one: '{{count}}',
      count_other: '{{count}}',
    },
    sections: {
      reading: 'My reading',
      activity: 'My activity',
      support: 'Support',
    },
    menu: {
      memo: 'My highlights & memos',
      guide: 'BomBom guide',
      notice: 'Notices',
      support: 'Help center',
    },
    loginPrompt: 'Log in to keep your reading record',
    daysTogether: 'Day {{days}} with BomBom!',
    unreadInquiry: 'unread inquiry reply',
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
  activity: {
    title: 'My reading activity',
    daysTogether: 'Day {{days}} with BomBom',
    companion: {
      label: "You've been with BomBom for",
      days_one: '{{count}} day',
      days_other: '{{count}} days',
      messageFirst: 'Your steady reading habit',
      messageSecond: 'is growing!',
    },
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    summary: {
      readCount: '<highlight>{{count}}</highlight> read',
      readCountFailed: "We couldn't load your read count.",
      lastMonthToDate: 'this time last month',
      sameAsLastMonthToDate: 'Same as this time last month',
      sameAsMonth: 'Same as {{month}}',
      comparedTo: '{{sign}}{{count}} vs {{label}}',
      readingKing: 'Most read',
      streakKing: 'Longest streak',
      rank: '#{{rank}}',
      finalRank: 'Final rank',
      noRank: 'No ranking record',
      keepingFirst: 'Holding #1',
      toNextRank: '{{count}} to the next rank',
      monthEndStreak: '{{days}}-day streak at month end',
      currentStreak: '{{days}}-day streak',
    },
    rankHistoryNotice:
      'Rankings are only available for the last {{months}} months',
    streakRules: {
      label: 'Streak rules',
      weekend: "Weekends and holidays don't break your streak",
      noNewsletter: "Weekdays with no newsletter don't break your streak",
      shield:
        'If you miss a weekday, a shield is used automatically to keep your streak',
      noShield: 'Without a shield, your streak ends',
    },
    category: {
      title: 'Categories read',
      loading: 'Loading category stats.',
      failed: "We couldn't load category stats.",
      empty: 'No categories read this month.',
      activeLabel: '{{name}} {{percent}}%, {{count}}',
      totalLabel: 'Reading share by category, {{count}} in total',
      count: '{{count}}',
      itemLabel: '{{name}}, {{count}}, {{percent}}%',
    },
    frequent: {
      title: 'Most read newsletters',
      failed: "We couldn't load your most read newsletters.",
      empty: 'No newsletters read this month.',
      count: '{{count}}',
    },
    trend: {
      title: 'Rankings',
      metricLabel: 'Ranking type',
      metrics: {
        reading: 'Most read',
        streak: 'Longest streak',
      },
      readCount: '{{count}} read',
      streakDays: '{{count}}-day streak',
      readCountShort: '{{count}}',
      streakDaysShort: '{{count}}d',
      rank: '#{{rank}}',
      record: '{{month}}, #{{rank}}, {{value}}',
      noRecord: '{{month}}, no record',
    },
    calendar: {
      title: 'Days read',
      dayCount_one: '{{count}} day',
      dayCount_other: '{{count}} days',
      less: 'Less',
      more: 'More',
      failed: "We couldn't load your reading days.",
      future: 'upcoming',
      readCount: '{{count}} read',
      notRead: 'Not read',
      dayLabel: '{{date}}, {{status}}',
      todaySuffix: ', today',
    },
  },
  subscriptions: {
    noticeLabel: 'About subscriptions',
    notice:
      'Newsletters are added here once you receive the first issue or welcome email.',
    empty: 'No subscriptions yet',
    emptyLead: 'Find a newsletter you like in our recommendations.',
    manualRequired: "BomBom couldn't unsubscribe for you",
    summary_one: '{{count}} subscription · {{articleCount}} in library',
    summary_other: '{{count}} subscriptions · {{articleCount}} in library',
    groups: {
      attention: 'Needs your attention',
      subscribed: 'Subscribed',
      paused: 'On a break',
      unsubscribing: 'Unsubscribing',
    },
    stats: {
      article_one: '{{count}} article in library',
      article_other: '{{count}} articles in library',
      highlight_one: '{{count}} highlight',
      highlight_other: '{{count}} highlights',
    },
    close: 'Close',
    unsubscribeManually: 'Unsubscribe yourself',
    sheet: {
      unsupported:
        "Use the <highlight>unsubscribe link</highlight> at the bottom of the email. BomBom can't unsubscribe you from this one directly.",
      unsubscribing: "We're unsubscribing you.",
    },
    unsubscribe: 'Unsubscribe',
    unsubscribed: "You've been unsubscribed.",
    removed: 'Removed from your list.',
    unsubscribeFailed: "We couldn't unsubscribe you. Please try again.",
    modal: {
      unsubscribe: {
        title: 'Unsubscribe from this newsletter?',
        description:
          "If you unsubscribe, you won't receive new issues of this newsletter.",
        confirm: 'Unsubscribe',
      },
      manual: {
        title: 'Please unsubscribe yourself',
        description:
          "Unsubscribe on the newsletter's page.\nAfter that, you can remove it from the list.",
        confirm: 'Go to unsubscribe',
        alreadyDone: 'I already unsubscribed',
      },
      remove: {
        title: 'Remove it from your list?',
        description:
          "If you haven't unsubscribed, emails will keep arriving and it will reappear with the next one.",
        confirm: 'Remove from list',
      },
    },
  },
  maeilMail: {
    editTitle: 'Edit subscription topics',
    tracks: {
      FE: 'Frontend',
      BE: 'Backend',
    },
    selectAtLeastOne: '* Please select at least one topic.',
    appliesNextIssue: 'Changes apply from the next issue.',
    edit: 'Edit',
    cancel: 'Cancel',
    updated: 'Your subscription has been updated.',
    updateFailed: 'Couldn’t update. Please try again.',
  },
  rewards: {
    title: 'Gifts',
    loading: 'Loading your gifts.',
    empty: "You don't have any gifts yet",
    emptyLead: 'Coupons you get from events will show up here.',
    couponAlt: 'Event coupon',
    issuedAt: 'Issued {{date}} at {{time}}',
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
      leagueDemotion: {
        label: 'League deadline notifications',
        hint: 'On Sunday evening, when reading today would keep you in your league',
      },
      inquiryMessageArrival: {
        label: '1:1 chat support notifications',
        hint: 'When you get a reply to your inquiry',
      },
    },
  },
};
