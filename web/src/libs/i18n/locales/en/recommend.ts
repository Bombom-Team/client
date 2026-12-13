import type { Translation } from '../../types';
import type { KO_RECOMMEND } from '../ko/recommend';

export const EN_RECOMMEND: Translation<typeof KO_RECOMMEND> = {
  trendy: {
    title: 'Trending newsletters',
    openSearch: 'Open search',
    searchPlaceholder: 'Search by newsletter name',
    searchLabel: 'Search newsletters',
    closeSearch: 'Close search',
    all: 'All',
    allCategoryLabel: 'All categories',
    categoryFilterLabel: 'Filter by {{name}}',
    listLabel: 'Newsletters in {{category}}',
    cardLabel: 'View {{name}} newsletter details',
    emptyTitle: 'No results found',
    emptyDescription: 'Try a different search term or category.',
    requestLabel: "Can't find a newsletter? Request to add it",
    requestTitle: 'Request a newsletter',
    requestDescription:
      "Can't find the newsletter you're looking for? Request to add it.",
  },
  hero: {
    title: 'Discover new newsletters! 📚',
    subtitle: "We'll recommend the best newsletters for your interests.",
    cta: 'Log in for personalized picks',
  },
  appInstall: {
    title: 'Insights that follow you anywhere',
    description:
      'Read newsletters comfortably anytime, anywhere,\non PC and in the mobile app.',
  },
  intro: {
    title: 'New to <highlight>BomBom</highlight>?',
    description: 'Get to know BomBom.',
    action: 'See the introduction',
    characterAlt: 'BomBom character',
  },
  promotion: {
    firstLine: 'Never miss',
    secondLine: 'a newsletter again',
    characterAlt: 'Bom character',
  },
  qr: {
    appStoreTitle: 'Install from the App Store',
    playStoreTitle: 'Install from Google Play',
    description: 'Scan the QR code to install the app',
  },
  noticeBar: {
    label: 'Featured notice',
    more: 'More',
    dontShowAgain: 'Don’t show again',
    close: 'Close notice',
  },
  leaderboard: {
    tabsLabel: 'Choose a reading ranking',
    monthly: 'Top readers this month',
    streak: 'Streak leaders',
    monthlyUpdateInfo: 'Rankings update every 10 minutes.',
    streakInfoLabel: 'About the streak ranking',
    streakUpdateInfo: 'Updated daily at midnight.',
    monthlyPageLabel: 'Top readers this month, page {{page}}',
    streakPageLabel: 'Streak leaders, page {{page}}',
    readCount: '{{count}} read',
    streakDays: '{{count}}-day streak',
    itemLabel: '#{{rank}}: {{name}}, {{countText}}',
    activityLink: 'See my reading activity',
    my: {
      nickname: '{{nickname}}',
      readNewsletters: 'Newsletters read',
      rank: '#{{rank}}',
      readCount: '{{count}}',
      toNextRank: 'To the next rank',
      readMore: '{{count}} more to read',
      streak: 'Reading streak',
      streakDays_one: '{{count}} day',
      streakDays_other: '{{count}} days',
      monthlySummary:
        'Your rank: #{{rank}}. Newsletters read: {{readCount}}. {{difference}} more to reach the next rank. Progress {{rate}}%',
      streakSummary:
        'Your rank: #{{rank}}. Reading streak days: {{days}}. Streak shield: {{shieldStatus}}',
      shieldUsed: 'used',
      shieldAvailable: 'available',
    },
    shield: {
      tooltip: 'Streak shield (1 per month)',
      tooltipUsed: 'Streak shield (1 per month) - used',
    },
    badge: {
      rankingGrade: {
        GOLD: 'No. 1',
        SILVER: 'No. 2',
        BRONZE: 'No. 3',
      },
      rankingTooltip: '{{grade}} reader of {{month}}/{{year}}',
      rankingAlt: '{{month}}/{{year}} ranking {{grade}}',
      streakDays: '{{days}}-day',
      streakTooltip: '{{days}} reading streak',
      streakAlt: '{{days}} reading streak badge',
      challengeTooltip: '{{name}} cohort {{generation}}',
      challengeAlt: '{{name}} cohort {{generation}} {{grade}}',
    },
  },
};
