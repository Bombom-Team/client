import type { Translation } from '../../types';
import type { KO_PRIVACY_POLICY } from '../ko/privacyPolicy';

// 법적 효력은 한국어 원문 기준이다
export const EN_PRIVACY_POLICY: Translation<typeof KO_PRIVACY_POLICY> = {
  title: 'Privacy Policy',
  intro:
    'This Privacy Policy applies to the <strong>BomBom web service and app</strong>. The service is provided by <strong>Antarctica</strong> on an "as is" basis.',
  collection: {
    title: 'Information collection and use',
    intro:
      'When you access, download, or use the service, we may collect the following information:',
    items: {
      ip: 'Your Internet Protocol address (e.g. IP address)',
      pages: 'Pages you visit and the time and date of your visits',
      duration: 'Time spent using the service',
      device: 'Information about your device, browser, and operating system',
    },
    location:
      'The service does not collect your precise location. However, it may determine your approximate location for the following purposes:',
    purposes: {
      personalization:
        'Location-based services: providing personalized content and recommendations',
      analytics:
        'Analytics and improvement: analyzing user behavior and improving service performance',
      thirdParty:
        'Third-party services: sending anonymized information to external services to improve the service',
    },
    contact:
      'The service provider may use the information collected to contact you with important information, notices, and marketing promotions.',
    personal:
      'For a better experience, we may ask for certain personally identifiable information (such as email, nickname, date of birth, and gender). This information is retained and used as described in this policy.',
  },
  thirdParty: {
    title: 'Third-party access',
    intro:
      'The service provider periodically sends anonymized, aggregated information to external services to help improve the service. We may also disclose your information in the following cases:',
    items: {
      legal: 'Legal requirements: when required by law, such as a subpoena',
      safety:
        'Safety: to protect the safety of you or others, investigate fraud, and similar purposes',
      trusted:
        'Trusted service providers: when they do not use the information independently and comply with this policy',
    },
  },
  optOut: {
    title: 'Opt-out rights and data retention',
    stop: 'You can stop all collection of information by ceasing to use the service or by deleting the app or your account.',
    retention:
      'The service provider retains your data for as long as you use the service. To request deletion of your data, please contact <mail>attractionmanager@gmail.com</mail>.',
  },
  children: {
    title: 'Children',
    noCollection:
      'We do not knowingly collect data from or market to children under the age of 13.',
    contact:
      'If you believe a child has provided personal information, please contact <mail>attractionmanager@gmail.com</mail> and we will take the necessary steps.',
  },
  changes: {
    title: 'Changes and consent',
    updates:
      'This policy may be updated from time to time, and any changes will be posted on this page. Continued use of the service constitutes acceptance of the changes.',
    effective:
      'This policy is effective as of <strong>September 10, 2025</strong>. By using the service, you consent to the processing of your information as described in this Privacy Policy.',
  },
  deletion: {
    title: 'Account deletion',
    intro:
      'You can delete your account yourself in the web service or the app.',
    items: {
      how: 'After logging in, click your profile > Delete account to delete your account at any time.',
      timing:
        'When you delete your account, all personal information and related data are deleted without delay and completely removed within 90 days.',
      help: 'If you have any trouble deleting your account, please contact <mail>attractionmanager@gmail.com</mail>.',
    },
  },
  contact: {
    title: 'Contact',
    text: 'For privacy-related inquiries, please email <mail>attractionmanager@gmail.com</mail>.',
  },
};
