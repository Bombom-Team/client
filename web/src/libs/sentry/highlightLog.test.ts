// eslint-disable-next-line import/named
import { logger } from '@sentry/react';
import {
  countHighlightMarks,
  getErrorLogAttributes,
  logHighlight,
} from './highlightLog';

jest.mock('@sentry/react', () => ({
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
}));
jest.mock('@bombom/shared/ui-web', () => ({
  isIOS: () => true,
  isWebView: () => true,
}));

describe('logHighlight', () => {
  it('플랫폼 정보를 붙여 info로 남긴다', () => {
    logHighlight('highlight.remove', {
      articleId: 1,
      highlightId: 2,
      source: 'toolbar',
    });

    expect(logger.info).toHaveBeenCalledWith('highlight.remove', {
      articleId: 1,
      highlightId: 2,
      source: 'toolbar',
      isIOS: true,
      isWebView: true,
    });
  });

  it('그려지지 않은 형광펜은 warn으로 남긴다', () => {
    logHighlight('highlight.add.drawn', {
      articleId: 1,
      highlightId: 2,
      drawn: false,
      markCount: 0,
      isSameArticle: true,
      hasContentRef: true,
      durationMs: 100,
    });

    expect(logger.warn).toHaveBeenCalledWith(
      'highlight.add.drawn',
      expect.objectContaining({ drawn: false }),
    );
  });

  it('저장 실패는 error로 남긴다', () => {
    logHighlight('highlight.add.error', {
      articleId: 1,
      status: 500,
      errorName: 'ApiError',
      durationMs: 100,
    });

    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  it('기록 중 오류가 나도 던지지 않는다', () => {
    jest.mocked(logger.warn).mockImplementation(() => {
      throw new Error('fail');
    });

    expect(() =>
      logHighlight('highlight.restore.missing', {
        articleId: 1,
        highlightId: 2,
      }),
    ).not.toThrow();
    expect(logger.warn).toHaveBeenCalledTimes(1);
  });
});

describe('countHighlightMarks', () => {
  it('해당 형광펜의 mark 개수를 센다', () => {
    const root = document.createElement('div');
    root.innerHTML =
      '<mark data-highlight-id="1">a</mark><mark data-highlight-id="1">b</mark><mark data-highlight-id="2">c</mark>';

    expect(countHighlightMarks(root, 1)).toBe(2);
    expect(countHighlightMarks(null, 1)).toBe(0);
  });
});

describe('getErrorLogAttributes', () => {
  it('상태 코드와 오류 이름만 꺼낸다', () => {
    const error = Object.assign(new Error('개인 정보'), { status: 400 });

    expect(getErrorLogAttributes(error)).toEqual({
      status: 400,
      errorName: 'Error',
    });
    expect(getErrorLogAttributes('x')).toEqual({
      status: null,
      errorName: 'string',
    });
  });
});
