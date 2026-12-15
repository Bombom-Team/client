import type { Translation } from '../../types';
import type { KO_EVENT } from '../ko/event';

export const EN_EVENT: Translation<typeof KO_EVENT> = {
  landingHero: {
    badge: '500 members and counting',
    title: 'Coffee’s\non BomBom!',
    cta: 'Check it out',
  },
  hero: {
    badge: 'EVENT celebrating 500 BomBom members',
    titleLine1: 'Coffee on us',
    titleLine2: 'for the first 70 BomBom users!',
    winRate: 'First come, 100% win',
    targetLabel: 'Who',
    target: 'BomBom members',
    scheduleLabel: 'When',
    schedule: 'Mon, Feb 23, 2 PM (KST) · 70 people',
    announceLabel: 'Winners',
    announce: 'Rewarded instantly',
    apply: 'Claim your reward',
    loginAndApply: 'Log in to claim your reward',
  },
  guide: {
    title: 'How to enter',
    step1: 'Tap <highlight>[Log in]</highlight> to sign up',
    login: 'Log in',
    step2: 'Sign up with <highlight>[a quick social login]</highlight>',
    step3:
      'You’re signed up!\nTap <highlight>[Claim your reward]</highlight> at the top of the event page\nand you’re done!\n',
    startNotice: '* Entries open on Feb 23 at 2 PM (KST).',
    apply: 'Claim your reward',
  },
  prize: {
    label: 'First 70 people!',
    title: 'Event prize',
    name: 'Mega Coffee Americano (Iced)',
  },
  share: {
    title: 'Spread the word!',
    description: 'The more you share, the better your chances! 🚀',
    count: '10 winners!',
    prizeAlt: 'Mega Coffee Americano',
    prizeNameLine1: 'Mega Coffee',
    prizeNameLine2: 'Americano (Iced)',
    step1: 'Share the event anywhere — social media, blogs, communities!',
    step2: 'Copy the <highlight>URL</highlight> of your post.',
    step3:
      'Tap the button below and submit the Google Form by 1 PM on 2/23 (KST)!',
    tip: 'The more URLs you share, the better your chances!',
    submit: 'Submit your share URLs',
    privateExcluded: '* Private accounts or deleted posts may be excluded.',
    deadline: '* The share form closes on 2026.02.23 at 13:00 (KST).',
  },
  footer: {
    title: 'Please read',
    notices: {
      target:
        'This event is open to all BomBom members, including existing members.',
      socialLogin:
        'Anyone who signed up with a BomBom-supported social login can take part.',
      instant:
        'Results are announced instantly, and coupons are issued right away.',
      oncePerRound:
        'Prizes are first come, first served, limited to one per person per round.',
      fraud: 'Wins may be canceled for fraudulent participation.',
      fallback:
        'If round 1 can’t take place for reasons on BomBom’s side, all first-come prizes may be given out in round 2 (the 23rd).',
      shareDraw:
        'Share event winners will be drawn and notified separately, regardless of entry order.',
    },
  },
  notification: {
    loading: 'Loading...',
    enabled: '🔔 Notifications on',
    installApp: '🔔 Install the app for notifications',
    subscribe: '🔔 Get event notifications',
    loginAndSubscribe: '🔔 Log in for notifications',
  },
  close: 'Close',
  loadingModal: {
    title: 'Connecting',
    description: 'Please wait a moment.',
  },
  notice: {
    notStarted: 'The event hasn’t started yet.',
    ended: 'The event has ended.',
    unavailable: 'You can’t enter the event right now.',
    seeEventPage: 'See the event page for details.',
    startsAt:
      'The event starts on <highlight>Feb 23 at 2 PM (KST)</highlight>!',
  },
  closeWarning: {
    title: 'Did you save the image?',
    description: 'After the event ends you can still find it in your Gifts,',
    recommend: 'but we recommend downloading the image.',
    saveAndClose: '💾 Save image and close',
    close: 'Just close',
  },
  queue: {
    issued: {
      message: 'Your coupon has been issued! 🎉',
      couponAlt: 'First-come prize coupon',
      issuedAt: 'Issued {{date}}',
      save: '💾 Save as image',
      fileName: 'BomBom_event_coupon.png',
    },
    ready: {
      message: 'Verify now to get your coupon right away!',
      expired: 'Verification time has expired.',
      expiresIn:
        '⏰ This window expires in <highlight>{{seconds}}</highlight> seconds.',
      leaving: 'You’ll leave the queue soon. To take part, please enter again.',
      passBeforeExpiry: 'Please complete verification before it expires!',
    },
    soldOut: {
      title: 'Event closed',
      description:
        'Sorry, all coupons for this event have been claimed. 😢\nStay tuned for the next event!',
      caution: '※ Check the event page for upcoming events.',
    },
    unregistered: {
      title: 'Not in the queue',
      description: 'Tap Claim your reward to join the queue.',
      caution:
        '※ If you don’t complete a verification request in time while waiting, it may expire and show this window.\nTap Claim your reward to join the queue again.',
    },
    waiting: {
      title: 'Waiting to connect',
      ahead: '<highlight>{{count}}</highlight> people are ahead of you.',
      soon: 'You’ll be connected automatically in a moment.',
      inOrder: 'You’ll be connected automatically in order.',
      resetCaution:
        '※ Closing this window, refreshing, or going back will reset your wait time.',
      soldOutCaution:
        '※ The event may close early if all coupons run out while you wait.',
    },
  },
  toast: {
    cancelFailed: 'Couldn’t leave the queue. Please try again.',
    issued: 'Your coupon has been issued!',
    issueFailed: 'Couldn’t issue your coupon. Please try again.',
    captchaFailed: 'CAPTCHA verification failed. Please try again.',
  },
};
