import type { Translation } from '../../types';
import type { KO_LOGIN } from '../ko/login';

export const EN_LOGIN: Translation<typeof KO_LOGIN> = {
  logoAlt: 'BomBom logo',
  greetingTitle: 'Welcome to BomBom',
  greetingMessage:
    'Manage the newsletters that brighten your day, all in one place',
  continueWithGoogle: 'Continue with Google',
  continueWithApple: 'Continue with Apple',
  terms:
    "By logging in, you agree to BomBom's <highlight>Terms of Service</highlight> and\n<highlight>Privacy Policy</highlight>.",
  failure: {
    title: "We couldn't complete your login",
    description:
      'Please try again in a moment. If the problem continues, let us know through Contact us.',
    contact: 'Contact us',
    confirm: 'OK',
  },
  inAppGuide: {
    title: "Google login isn't available\nin in-app browsers",
    description:
      'In-app browsers like KakaoTalk and Instagram\nrestrict Google login for security reasons.\nLog in instantly with the BomBom app.',
    openApp: 'Open in the BomBom app',
    backToLogin: '← Back to login',
  },
};
