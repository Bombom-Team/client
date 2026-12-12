import type { Translation } from '../../types';
import type { KO_NEWSLETTER_DETAIL } from '../ko/newsletterDetail';

export const EN_NEWSLETTER_DETAIL: Translation<typeof KO_NEWSLETTER_DETAIL> = {
  info: 'Newsletter information',
  summary:
    '{{name}}, {{category}} category, published {{issueCycle}}. {{description}}',
  mainSiteDescription: "Opens the newsletter's official page.",
  issueCycle: 'Published {{issueCycle}}',
  introduction: 'About',
  previousNewsletters: 'Past issues',
  similarNewsletters: 'Similar newsletters',
  imageAlt: '{{name}} newsletter image',
  openPrevious: 'See past issues',
  noPrevious: 'There are no past issues yet.',
  emailCopiedAlert:
    'Your email has been copied. Use it to subscribe to the newsletter.',
  subscribeButton: {
    loginRequired: 'Log in to subscribe',
    subscribed: 'Subscribed',
    subscribe: 'Subscribe',
  },
  guide: {
    title: 'How to subscribe',
    clickTitle: 'Tap Subscribe',
    clickDescription: 'Tap the "Subscribe" button above.',
    visitTitle: 'Open the subscription page',
    visitDescription:
      "You'll go to the newsletter's official subscription page.",
    pasteTitle: 'Paste your BomBom email',
    pasteDescription: 'Enter your BomBom email in the email field.',
    pasteTip: 'If you came through BomBom, you can paste it right away!',
    confirmTitle: 'Confirm your subscription',
    confirmDescription:
      'It appears in your subscriptions automatically once BomBom receives the first newsletter (or welcome email) from the publisher.',
  },
};
