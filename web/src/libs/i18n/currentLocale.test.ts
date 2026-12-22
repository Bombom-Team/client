import i18n from 'i18next';
import { getCurrentLocale } from './currentLocale';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from './locale';
import { DEFAULT_NAMESPACE, RESOURCES } from './resources';

describe('getCurrentLocale', () => {
  it('선택한 언어에 번역이 하나도 없어도 선택한 언어를 반환한다', async () => {
    await i18n.init({
      resources: RESOURCES,
      lng: 'en',
      fallbackLng: DEFAULT_LOCALE,
      supportedLngs: SUPPORTED_LOCALES,
      ns: [DEFAULT_NAMESPACE],
      defaultNS: DEFAULT_NAMESPACE,
      initAsync: false,
    });

    expect(getCurrentLocale()).toBe('en');
  });
});
