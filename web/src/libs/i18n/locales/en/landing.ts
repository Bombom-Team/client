import type { Translation } from '../../types';
import type { KO_LANDING } from '../ko/landing';

export const EN_LANDING: Translation<typeof KO_LANDING> = {
  goToService: 'Go to BomBom',
  hero: {
    badge: 'All-in-one newsletter platform',
    titleLine1: 'All your newsletters,',
    titleHighlight: 'in one place',
    descriptionLine1:
      'Gather the newsletters scattered across your inbox and read them with ease.',
    descriptionLine2: 'Never miss what matters again.',
    scroll: 'Scroll to learn more',
  },
  painPoint: {
    title: 'Why BomBom?',
    subtitleLine1: 'Valuable reads lost in a cluttered inbox',
    subtitleLine2: 'Busy days that let even must-read newsletters slip by',
    points: {
      hardToFind: 'They’re mixed in with other email, so they’re hard to find',
      notReading: 'I subscribe, but I never get around to reading them',
      pilingUp:
        'I want to read them, but once they pile up, they keep piling up',
    },
    lead: 'Are newsletters just piling up in your inbox?',
    support: 'Now manage them all in one place with BomBom',
  },
  features: {
    discover: {
      title: 'Find newsletters that fit your taste',
      line1: 'Discover content across a wide range of categories,',
      line2: 'and explore newsletters on new topics.',
      imageAlt: 'Newsletter recommendations',
      categoryAlt: 'Newsletter categories',
    },
    archive: {
      title: 'No more newsletter overload',
      line1: 'See only what arrived today,',
      line2: 'and keep past issues safely stored.',
      line3: 'Nothing gets buried in spam — we collect every issue.',
      imageAlt: 'Today’s newsletters',
      navAlt: 'Navigation bar',
    },
    note: {
      title: 'Capture what matters right away',
      line1: 'Highlight important passages as you read,',
      line2: 'and jot down your thoughts and ideas as notes.',
      imageAlt: 'Highlights & notes',
    },
    notification: {
      title: 'Never miss a must-read',
      line1: 'Get notified the moment an important newsletter arrives.',
      line2: 'Catch up on what interests you, even on busy days,',
      line3: 'and never miss the right time to read.',
      imageAlt: 'Newsletter notifications',
    },
  },
  popular: {
    title: 'Popular newsletters',
    description: 'Newsletters across many topics, all on BomBom',
    viewAll: 'See all newsletters →',
    categories: {
      trend: 'Trends/Lifestyle',
      business: 'Business/Finance',
      tech: 'IT/Tech',
    },
    names: {
      newneek: 'NEWNEEK',
      careet: 'Careet',
      kkatalog: 'Kkatalog',
      geeknews: 'GeekNews',
    },
    newsletters: {
      newneek: 'Curious about the world? NEWNEEK makes knowledge easy and fun!',
      dailybyte:
        'The easiest way to understand the economy in 10 minutes a day',
      careet:
        'A trend briefing for Gen Z, featuring the lifestyle and content young people are into.',
      kkatalog:
        'What’s new, and what will make you happy? Our editors pick products with a discerning eye and deliver them to your inbox, along with videos, reviews, and launch news from The Edit.',
      geeknews: 'Every Monday morning, the past week’s GeekNews',
    },
  },
  appDownload: {
    title: 'Insights that follow you anywhere',
    descriptionLine1: 'On your PC or in the mobile app,',
    descriptionLine2: 'read newsletters comfortably wherever you are.',
    appStore: 'Get it on the App Store',
    googlePlay: 'Get it on Google Play',
  },
  cta: {
    title: 'Just the information you need',
    description:
      'Clear out the inbox clutter, focus on the newsletters that matter, and grow a little every day.',
    start: 'Get started',
  },
};
