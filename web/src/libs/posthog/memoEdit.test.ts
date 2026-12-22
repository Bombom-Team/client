import { startMemoEdit } from './memoEdit';
import { trackPostHogEvent } from './posthog';

jest.mock('./posthog', () => ({ trackPostHogEvent: jest.fn() }));

const startEdit = (original = '') =>
  startMemoEdit({ highlightId: 1, articleId: 2, original, isLocal: false });

const getEvents = () =>
  jest.mocked(trackPostHogEvent).mock.calls.map(([event]) => event);

describe('startMemoEdit', () => {
  beforeEach(() => jest.clearAllMocks());

  it('여러 번 자동 저장돼도 편집이 끝나면 작성 한 번으로 기록한다', () => {
    const edit = startEdit();
    edit.save('안')(true);
    edit.save('안녕')(true);
    edit.end();

    expect(getEvents()).toEqual(['memo_started', 'memo_created']);
  });

  it('편집이 끝난 뒤 저장 응답이 오면 그때 기록한다', () => {
    const edit = startEdit('이전');
    const settle = edit.save('');
    edit.end();
    expect(getEvents()).toEqual(['memo_started']);

    settle(true);
    expect(getEvents()).toEqual(['memo_started', 'memo_deleted']);
  });

  it('응답 순서가 뒤바뀌면 마지막에 요청한 내용을 기준으로 기록한다', () => {
    const edit = startEdit('이전');
    const settleFirst = edit.save('중간');
    const settleLast = edit.save('');
    settleLast(true);
    settleFirst(true);
    edit.end();

    expect(getEvents()).toEqual(['memo_started', 'memo_deleted']);
  });

  it('저장에 실패하면 완료로 세지 않고 메모 내용도 보내지 않는다', () => {
    const edit = startEdit();
    edit.save('비밀 메모')(false);
    edit.end();

    expect(getEvents()).toEqual(['memo_started', 'action_failed']);
    expect(
      JSON.stringify(jest.mocked(trackPostHogEvent).mock.calls),
    ).not.toContain('비밀 메모');
  });
});
