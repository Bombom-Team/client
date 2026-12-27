import { getRestoredMonth } from './viewMonth';

const saved = { memberId: 1, viewMonth: { year: 2026, month: 11 } };

beforeEach(() => {
  jest.useFakeTimers().setSystemTime(new Date(2026, 11, 27));
});

afterEach(() => {
  jest.useRealTimers();
});

it('같은 회원이면 가입한 달부터 이번 달까지 복원한다', () => {
  expect(getRestoredMonth(saved, 1, '2026-11-30')).toEqual(saved.viewMonth);
  const current = { year: 2026, month: 12 };
  expect(
    getRestoredMonth({ ...saved, viewMonth: current }, 1, '2026-11-30'),
  ).toEqual(current);
});

it('회원이 다르거나 가입일을 확인하지 못하면 복원하지 않는다', () => {
  expect(getRestoredMonth(saved, 2, '2026-01-01')).toBeUndefined();
  expect(getRestoredMonth(saved, 1, undefined)).toBeUndefined();
  expect(getRestoredMonth(undefined, 1, '2026-01-01')).toBeUndefined();
});

it('가입 전이나 미래의 달은 복원하지 않는다', () => {
  expect(getRestoredMonth(saved, 1, '2026-12-01')).toBeUndefined();
  expect(
    getRestoredMonth(
      { ...saved, viewMonth: { year: 2027, month: 1 } },
      1,
      '2026-01-01',
    ),
  ).toBeUndefined();
});
