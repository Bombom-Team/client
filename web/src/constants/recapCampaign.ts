export const campaign = {
  // 2026년 운영 읽기 이력 267건의 평균 6,167자를 백 자 단위로 반올림했다.
  charactersPerArticle: 6200,
  charactersPerBook: 100_000,
  // 2026년 12월 26일까지의 읽기 기록을 12월 27일에 집계했다.
  community: {
    startDate: '2026-01-01',
    endDate: '2026-12-26',
    // 기간 중 10편 이상 읽은 회원의 총 읽기 편수
    articles: 64_940,
    readers: 756,
  },
  period: { startDate: '2026-01-01', endDate: '2026-12-26' },
  from: Date.parse('2026-12-27T00:00:00+09:00'),
  until: Date.parse('2027-02-01T00:00:00+09:00'),
};
export const LAST_STEP = 11;
