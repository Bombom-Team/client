import { formatNoticeDate, isNewNotice } from './noticeDate';

const NOW = new Date('2026-12-05T12:00:00');

describe('formatNoticeDate', () => {
  it('올해 작성된 공지면 월과 일만 반환한다', () => {
    expect(formatNoticeDate('2026-03-09T10:00:00', 'ko', NOW)).toBe('3월 9일');
  });

  it('지난해 작성된 공지면 연도를 함께 반환한다', () => {
    expect(formatNoticeDate('2025-12-26T10:00:00', 'ko', NOW)).toBe(
      '2025년 12월 26일',
    );
  });
});

describe('isNewNotice', () => {
  it('작성 후 15일이 지나지 않았으면 새 공지로 본다', () => {
    expect(isNewNotice('2026-11-20T13:00:00', NOW)).toBe(true);
  });

  it('작성 후 15일이 지났으면 새 공지로 보지 않는다', () => {
    expect(isNewNotice('2026-11-20T12:00:00', NOW)).toBe(false);
  });
});
