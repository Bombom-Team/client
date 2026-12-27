import { changeLanguage } from 'i18next';
import {
  articlesPerBook,
  communityReadingVolume,
  crossedMilestones,
  readingEncouragement,
  readingVolume,
} from './readingVolume';

describe('읽은 분량 환산', () => {
  it('읽은 글 327편을 환산하면 약 203만 자와 20.3권으로 표시한다', () => {
    expect(readingVolume(327)).toEqual({
      characters: '202.7만',
      amount: 20.3,
    });
  });
  it('리캡 최소 편수를 읽으면 한 권보다 작은 분량을 표시한다', () => {
    expect(readingVolume(10).amount).toBe(0.6);
  });
  it('초대장과 리캡에 같은 환산 기준을 적용한다', () => {
    expect(readingVolume(articlesPerBook).amount).toBe(1);
  });
});

describe('함께 읽은 분량', () => {
  it('2026년 캠페인 기간을 조회하면 10편 이상 읽은 회원의 총 읽기 분량을 표시한다', () => {
    expect(
      communityReadingVolume({
        startDate: '2026-01-01',
        endDate: '2026-12-26',
      }),
    ).toBe('4,026');
  });

  it('조회 기간이 다르면 연간 합계를 생략한다', () => {
    expect(
      communityReadingVolume({
        startDate: '2026-01-01',
        endDate: '2026-12-25',
      }),
    ).toBeNull();
    expect(
      communityReadingVolume({
        startDate: '2026-02-01',
        endDate: '2026-12-26',
      }),
    ).toBeNull();
  });
});

describe('읽은 편수별 응원 문구', () => {
  it('평균 미만이면 평균을 언급하지 않고 하루 한 편을 제안한다', () => {
    expect(readingEncouragement(85)).toEqual([
      '하루 한 편이면 충분해요.',
      '1년이면 책 약 23권 분량이 쌓여요.',
    ]);
  });
  it('반올림한 배수가 1이면 평균만큼 읽었다고 안내한다', () => {
    expect(readingEncouragement(86)[0]).toBe('봄봄 독자 평균만큼 읽었어요!');
  });
  it('평균 이상이면 실제 편수로 배수를 계산한다', () => {
    expect(readingEncouragement(327)[1]).toBe(
      '2026년에 쌓은 읽기 습관, 2027년에도 이어가 봐요.',
    );
    expect(readingEncouragement(327)[0]).toBe(
      '봄봄 독자 평균의 3.8배를 읽었어요!',
    );
  });
});

it('한 달에 넘긴 100편 단위 기록을 중복 없이 모두 표시한다', () => {
  expect(crossedMilestones(0, 327)).toEqual([100, 200, 300]);
  expect(crossedMilestones(90, 200)).toEqual([100, 200]);
  expect(crossedMilestones(200, 299)).toEqual([]);
});

it('영어로 전환하면 글자 수를 만 단위로 줄이지 않고 응원 문구를 영어로 표시한다', async () => {
  await changeLanguage('en');
  try {
    expect(readingVolume(327).characters).toBe('2,027,400');
    expect(readingEncouragement(85)[0]).toBe('Try one issue a day.');
  } finally {
    await changeLanguage('ko');
  }
});
