import { logger } from '@bombom/shared/utils';
import posthogSdk from 'posthog-js';
import { initPostHog, trackPostHogEvent } from './posthog';

jest.mock('@bombom/shared/utils', () => ({ logger: { warn: jest.fn() } }));
jest.mock('@/apis/env', () => ({ ENV: { posthogProjectToken: 'test' } }));
jest.mock('@/utils/environment', () => ({ isProduction: true }));
jest.mock('posthog-js', () => ({
  init: jest.fn(),
  capture: jest.fn(),
}));

describe('PostHog 초기화와 전송', () => {
  it('초기화가 실패하면 이벤트를 보내지 않고 원본 오류를 남기지 않는다', () => {
    jest.mocked(posthogSdk.init).mockImplementationOnce(() => {
      throw new Error('private');
    });
    initPostHog(() => '/');
    trackPostHogEvent('sign_up', { method: 'oauth' });
    expect(posthogSdk.capture).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledWith(
      '[PostHog] 초기화에 실패했습니다.',
    );
  });

  it('초기화 후 전송에 실패해도 이후 이벤트는 정상적으로 시도한다', () => {
    jest.mocked(posthogSdk.init).mockReturnValue(posthogSdk);
    initPostHog(() => '/');
    initPostHog(() => '/');
    expect(posthogSdk.init).toHaveBeenCalledTimes(1);
    jest.mocked(posthogSdk.capture).mockImplementationOnce(() => {
      throw new Error('private');
    });
    trackPostHogEvent('sign_up', { method: 'oauth' });
    trackPostHogEvent('article_read_completed', { article_id: 7 });
    expect(posthogSdk.capture).toHaveBeenLastCalledWith(
      'article_read_completed',
      { article_id: 7 },
    );
  });
});
