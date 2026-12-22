import { sendMessageToRN } from '@bombom/shared/ui-web';
import posthogSdk from 'posthog-js';
import { initPostHog } from './posthog';
import { syncPostHogMember } from './syncPostHogMember';

jest.mock('@bombom/shared/ui-web', () => ({ sendMessageToRN: jest.fn() }));
jest.mock('@bombom/shared/utils', () => ({ logger: { warn: jest.fn() } }));
jest.mock('@/apis/env', () => ({ ENV: { posthogProjectToken: 'test' } }));
jest.mock('@/utils/environment', () => ({ isProduction: true }));
jest.mock('posthog-js', () => ({
  init: jest.fn(),
  get_distinct_id: jest.fn(),
  identify: jest.fn(),
  reset: jest.fn(),
}));

describe('PostHog 회원 연결', () => {
  beforeAll(() => {
    jest.mocked(posthogSdk.init).mockReturnValue(posthogSdk);
    initPostHog(() => '/');
  });

  it('회원 식별에 실패해도 로그인 처리를 중단하지 않는다', () => {
    jest.mocked(posthogSdk.identify).mockImplementationOnce(() => {
      throw new Error('failed');
    });
    expect(() => syncPostHogMember(123)).not.toThrow();
  });

  it('로그인하면 익명 이력을 유지하고 앱에도 회원 ID를 보낸다', () => {
    jest.mocked(posthogSdk.get_distinct_id).mockReturnValue('anonymous');
    syncPostHogMember(123);
    expect(posthogSdk.reset).not.toHaveBeenCalled();
    expect(posthogSdk.identify).toHaveBeenCalledWith('123');
    expect(sendMessageToRN).toHaveBeenCalledWith({
      type: 'SYNC_POSTHOG_MEMBER',
      payload: { memberId: 123 },
    });
  });

  it('같은 회원을 다시 조회하면 식별 요청을 반복하지 않는다', () => {
    jest.mocked(posthogSdk.get_distinct_id).mockReturnValue('123');
    syncPostHogMember(123);
    expect(posthogSdk.reset).not.toHaveBeenCalled();
    expect(posthogSdk.identify).not.toHaveBeenCalled();
  });

  it('계정이 바뀌면 이전 회원을 초기화한 뒤 새 회원을 연결한다', () => {
    jest.mocked(posthogSdk.get_distinct_id).mockReturnValue('123');
    expect.assertions(2);
    jest.mocked(posthogSdk.identify).mockImplementationOnce(() => {
      expect(posthogSdk.reset).toHaveBeenCalledTimes(1);
    });
    syncPostHogMember(456);
    expect(posthogSdk.identify).toHaveBeenCalledWith('456');
  });

  it('로그아웃하면 웹과 앱에서 회원 연결을 끊는다', () => {
    jest.mocked(posthogSdk.get_distinct_id).mockReturnValue('123');
    syncPostHogMember(null);
    expect(posthogSdk.reset).toHaveBeenCalledTimes(1);
    expect(posthogSdk.identify).not.toHaveBeenCalled();
    expect(sendMessageToRN).toHaveBeenCalledWith({
      type: 'SYNC_POSTHOG_MEMBER',
      payload: { memberId: null },
    });
  });
});
