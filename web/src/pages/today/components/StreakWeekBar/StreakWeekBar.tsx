import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import Skeleton from '@/components/Skeleton/Skeleton';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { formatDate } from '@/utils/date';
import type { RecentStreakDayStatus } from '@/apis/members/members.api';
import ShieldOutlineIcon from '#/assets/svg/shield-outline.svg';
import ShieldIcon from '#/assets/svg/shield.svg';
import StreakIcon from '#/assets/svg/streak.svg';

// 서버가 새 상태를 추가해도 깨지지 않도록 모르는 값은 UNKNOWN으로 그린다.
type WeekDayStatus = RecentStreakDayStatus | 'FUTURE' | 'UNKNOWN';

// 이번 주 월요일은 오늘을 포함한 최근 7일 안에 항상 들어 있다.
const RECENT_DAY_COUNT = 7;
const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const WEEK_DAY_STATUSES: WeekDayStatus[] = [
  'READ',
  'PENDING',
  'BEFORE_JOIN',
  'SHIELD',
  'REST',
  'NO_ARTICLE',
  'MISSED',
  'FUTURE',
  'UNKNOWN',
];

// 연속 기록이 끊기지 않고 이어진 날. 칸을 회색으로 채운다.
const KEPT_STATUSES: WeekDayStatus[] = ['SHIELD', 'REST', 'NO_ARTICLE'];

const toWeekDayStatus = (status: string | undefined): WeekDayStatus => {
  if (status === undefined) return 'FUTURE';
  if (WEEK_DAY_STATUSES.some((weekDayStatus) => weekDayStatus === status)) {
    return status as WeekDayStatus;
  }
  return 'UNKNOWN';
};

// 'YYYY-MM-DD'만 넘기면 UTC 자정으로 읽히므로 시각을 붙여 기기 시간대로 읽는다.
const parseDate = (date: string) => new Date(`${date}T00:00:00`);

const getThisWeekDates = (today: string) => {
  const monday = parseDate(today);
  // getDay()는 일요일이 0이므로 월요일을 0으로 맞춘다.
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

  return WEEKDAYS.map((weekday, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);

    return { date: formatDate(date, '-'), weekday };
  });
};

const StreakWeekBar = () => {
  const { t } = useTranslation();
  const { data: recentStreak, isLoading } = useQuery(
    queries.recentStreak({ days: RECENT_DAY_COUNT }),
  );

  // 응답을 기다리는 동안 자리를 잡아 두어 아래 목록이 밀리지 않게 한다.
  if (isLoading) {
    return <Skeleton width="100%" height="46px" borderRadius="16px" />;
  }

  // 최근 N일은 날짜 오름차순이라 마지막 날이 오늘이다.
  const today = recentStreak?.days.at(-1)?.date;

  if (!recentStreak || !today) return null;

  const { dayCount, streakShield, days } = recentStreak;
  const statusByDate = new Map<string, string>(
    days.map(({ date, status }) => [date, status]),
  );
  const dayList = getThisWeekDates(today).map(({ date, weekday }) => ({
    date,
    status: toWeekDayStatus(statusByDate.get(date)),
    isToday: date === today,
    weekday,
  }));
  const summary = t('today.streak.summary', {
    days: dayCount,
    shields: streakShield.remainingCount,
    dayStatuses: dayList
      .filter(({ status }) => status !== 'FUTURE')
      .map(({ weekday, status }) =>
        t('today.streak.dayStatus', {
          weekday: t(`shared.weekdayNames.${weekday}`),
          status: t(`today.streak.status.${status}`),
        }),
      )
      .join(', '),
  });

  return (
    <Container
      ref={observeExposure('streak_week_viewed', { count: dayCount })}
      to="/my/reading-activity"
      aria-label={t('today.streak.activityLink', { summary })}
      onClick={() => {
        trackPostHogEvent('streak_week_clicked', { count: dayCount });
        trackEvent({
          category: 'ReadingActivity',
          action: '읽기 활동 진입',
          label: '투데이 연속 읽기 바',
        });
      }}
    >
      <Content aria-hidden="true">
        <StatGroup>
          <StreakCount>
            <StreakIcon width={20} height={20} />
            {t('today.streak.dayCount', { count: dayCount })}
          </StreakCount>
          <ShieldCount>
            {streakShield.remainingCount > 0 ? (
              <ShieldIcon width={16} height={16} />
            ) : (
              <ShieldOutlineIcon width={16} height={16} />
            )}
            {streakShield.remainingCount}
          </ShieldCount>
        </StatGroup>
        <DayList>
          {dayList.map(({ date, status, isToday, weekday }) => (
            <DayCircle key={date} status={status} isToday={isToday}>
              {status === 'SHIELD' ? (
                <ShieldIcon width={12} height={12} />
              ) : (
                t(`shared.weekdays.${weekday}`)
              )}
            </DayCircle>
          ))}
        </DayList>
      </Content>
      <ChevronWrapper aria-hidden="true">
        <ChevronIcon direction="right" width={16} height={16} />
      </ChevronWrapper>
    </Container>
  );
};

export default StreakWeekBar;

const Container = styled(Link)`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 16px;

  display: flex;
  gap: 8px;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};

  box-sizing: border-box;

  text-decoration: none;

  &:hover {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

// 글자가 커져 한 줄에 다 들어가지 않으면 요일 줄을 아래로 내린다.
// 한 줄이면 요일 줄이 오른쪽 끝에 붙고, 넘쳐서 다음 줄로 내려가면 왼쪽부터 놓인다.
// (space-between은 줄에 항목이 하나뿐이면 시작점에 둔다.)
const Content = styled.span`
  min-width: 0;

  display: flex;
  gap: 8px;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
`;

const StatGroup = styled.span`
  display: flex;
  gap: 8px;
  flex-shrink: 0;
  align-items: center;
`;

const StreakCount = styled.span`
  display: flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;

  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

// 연속 일수처럼 배경 없이 아이콘과 숫자만 둬서 요일 칸과 구분한다.
const ShieldCount = styled.span`
  display: flex;
  gap: 2px;
  flex-shrink: 0;
  align-items: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Bold};
`;

const DayList = styled.span`
  display: flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;
`;

// 오늘은 읽기 전이면 상태와 관계없이 주황 점선으로 표시해 어느 칸이 오늘인지 보이게 한다.
const DayCircle = styled.span<{
  status: WeekDayStatus;
  isToday: boolean;
}>`
  /* 글자가 커지면 칸도 같이 커지게 줄 높이(lh)를 기준으로 잡는다.
     구버전 Android 앱(textZoom)은 em을 확대 전 값으로 계산해 칸이 그대로였다. lh를 모르는 브라우저는 20px. */
  width: 20px;
  width: max(20px, calc(1lh + 6px));
  height: 20px;
  height: max(20px, calc(1lh + 6px));
  border: 1px
    ${({ status, isToday }) =>
      status === 'MISSED' || (isToday && status !== 'READ')
        ? 'dashed'
        : 'solid'}
    ${({ status, isToday, theme }) => {
      if (isToday && status !== 'READ') return theme.colors.primaryBomBom;
      if (status === 'MISSED') return theme.colors.stroke;
      return 'transparent';
    }};
  border-radius: 50%;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background-color: ${({ status, isToday, theme }) => {
    if (status === 'READ') {
      return isToday ? theme.colors.primaryBomBom : theme.colors.primaryLight;
    }
    if (KEPT_STATUSES.includes(status)) return theme.colors.dividers;
    return 'transparent';
  }};
  color: ${({ status, isToday, theme }) => {
    if (status === 'READ') {
      return isToday ? theme.colors.white : theme.colors.primaryBomBom;
    }
    if (status === 'PENDING') return theme.colors.primaryBomBom;
    if (
      status === 'BEFORE_JOIN' ||
      status === 'FUTURE' ||
      status === 'UNKNOWN'
    ) {
      return theme.colors.disabledText;
    }
    return theme.colors.textTertiary;
  }};
  font: ${({ isToday, theme }) =>
    isToday ? theme.fonts.t1Bold : theme.fonts.t1Regular};

  box-sizing: border-box;
`;

const ChevronWrapper = styled.span`
  display: flex;
  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.textTertiary};
`;
