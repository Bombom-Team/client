import { getDeviceLocale } from './deviceLocale';

const mockBrowser = (userAgent: string, languages: string[]) => {
  jest.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
  jest.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);
};

describe('getDeviceLocale', () => {
  afterEach(() => jest.restoreAllMocks());

  it.each([
    'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)',
    'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
    'Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)',
    'Mozilla/5.0 (compatible; Daum/4.1; +http://cs.daum.net/faq/15/4118.html)',
  ])(
    '검색 봇이면 브라우저 언어가 영어여도 한국어로 정한다: %s',
    (userAgent) => {
      mockBrowser(userAgent, ['en-US']);

      expect(getDeviceLocale()).toBe('ko');
    },
  );

  it('일반 브라우저면 브라우저 언어로 정한다', () => {
    mockBrowser(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
      ['en-US'],
    );

    expect(getDeviceLocale()).toBe('en');
  });
});
