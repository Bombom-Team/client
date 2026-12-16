import { monthlyReportQueries } from '@bombom/shared/apis/monthlyreport';
import { myPageQueries } from '@bombom/shared/apis/mypage';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Trans, useTranslation } from 'react-i18next';
import RankHistoryNotice from './RankHistoryNotice';
import StreakRuleHelp from './StreakRuleHelp';
import {
  FREQUENT_NEWSLETTER_LIMIT,
  TREND_MONTH_COUNT,
} from '../../constants/readingActivity';
import { useRankByMonth } from '../../hooks/useRankByMonth';
import {
  getCurrentViewMonth,
  getViewMonthFromDate,
  isWithinRecentMonths,
  shiftViewMonth,
  toMonthKey,
} from '../../utils/viewMonth';
import Skeleton from '@/components/Skeleton/Skeleton';
import { useLocale } from '@/libs/i18n/useLocale';
import { observeExposure } from '@/libs/posthog/exposure';
import { formatMonthLabel } from '@/utils/date';
import type { ViewMonth } from '../../types/viewMonth';
import type { TFunction } from 'i18next';
import CrownIcon from '#/assets/svg/crown.svg';
import StreakIcon from '#/assets/svg/streak.svg';

type ComparisonTone = 'up' | 'down' | 'same';

interface ReadingSummaryProps {
  viewMonth: ViewMonth;
}

interface Comparison {
  tone: ComparisonTone;
  text: string;
}

// 비교는 제목 옆 작은 라벨로 늘 보여 준다. 덜 읽은 달도 문장 대신 숫자로만 담담하게 알린다.
const getComparison = (
  readCount: number,
  previousReadCount: number,
  isCurrentMonth: boolean,
  previousMonthLabel: string,
  t: TFunction,
): Comparison => {
  const difference = readCount - previousReadCount;

  if (difference === 0) {
    return {
      tone: 'same',
      text: isCurrentMonth
        ? t('my.activity.summary.sameAsLastMonthToDate')
        : t('my.activity.summary.sameAsMonth', { month: previousMonthLabel }),
    };
  }

  // 9월을 볼 때 "지난달"은 오늘 기준 지난달로 읽힐 수 있어 지난 달들은 월을 적는다.
  return {
    tone: difference > 0 ? 'up' : 'down',
    text: t('my.activity.summary.comparedTo', {
      label: isCurrentMonth
        ? t('my.activity.summary.lastMonthToDate')
        : previousMonthLabel,
      sign: difference > 0 ? '+' : '−',
      count: Math.abs(difference),
    }),
  };
};

const ReadingSummary = ({ viewMonth }: ReadingSummaryProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const device = useDevice();
  const isMobile = device !== 'pc';
  const { year, month } = viewMonth;
  const monthKey = toMonthKey(viewMonth);
  const isCurrentMonth = monthKey === toMonthKey(getCurrentViewMonth());
  const previousMonth = shiftViewMonth(viewMonth, -1);

  const { data: dashboard, isError: isDashboardError } = useQuery(
    monthlyReportQueries.getReadingDashboard({
      year,
      month,
      limit: FREQUENT_NEWSLETTER_LIMIT,
    }),
  );
  const { data: previousCalendar } = useQuery(
    monthlyReportQueries.getReadingCalendar(previousMonth),
  );
  const { data: joinDays } = useQuery(myPageQueries.getMemberJoinDays());
  const { rankByMonth, myReadingRank, myStreakRank } = useRankByMonth();
  const isRankAvailable = isWithinRecentMonths(viewMonth, TREND_MONTH_COUNT);
  // 가입하기 전 달과는 비교하지 않는다(0개와 비교하면 의미 없는 +N이 나온다).
  const canCompare =
    !!joinDays &&
    toMonthKey(previousMonth) >=
      toMonthKey(getViewMonthFromDate(joinDays.joinedAt));

  // 이번 달은 아직 진행 중이므로 지난달의 같은 날짜까지만 비교한다.
  const comparedDayLimit = isCurrentMonth
    ? new Date().getDate()
    : Number.POSITIVE_INFINITY;
  const previousReadCount = previousCalendar
    ?.filter(({ date }) => Number(date.slice(-2)) <= comparedDayLimit)
    .reduce((total, { readCount }) => total + readCount, 0);
  const comparison =
    canCompare && dashboard && previousReadCount !== undefined
      ? getComparison(
          dashboard.readArticleCount,
          previousReadCount,
          isCurrentMonth,
          formatMonthLabel(previousMonth.month, locale),
          t,
        )
      : null;

  const readingRank = rankByMonth[monthKey]?.reading;
  const streakRank = rankByMonth[monthKey]?.streak;

  let readingRankDescription: string = readingRank
    ? t('my.activity.summary.finalRank')
    : t('my.activity.summary.noRank');
  if (isCurrentMonth && myReadingRank) {
    // 1위는 앞 순위가 없어 차이가 0으로 내려온다.
    readingRankDescription =
      myReadingRank.rank === 1
        ? t('my.activity.summary.keepingFirst')
        : t('my.activity.summary.toNextRank', {
            count: myReadingRank.nextRankDifference,
          });
  }

  let streakRankDescription: string = streakRank
    ? t('my.activity.summary.monthEndStreak', { days: streakRank.value })
    : t('my.activity.summary.noRank');
  if (isCurrentMonth && myStreakRank) {
    streakRankDescription = t('my.activity.summary.currentStreak', {
      days: myStreakRank.dayCount,
    });
  }

  return (
    <Container isMobile={isMobile}>
      <Headline>
        {dashboard && (
          <ReadCount
            ref={observeExposure('reading_stat_viewed', {
              ...viewMonth,
              stat: 'read_count',
              data_state: 'ready',
            })}
          >
            <Trans
              i18nKey="my.activity.summary.readCount"
              values={{ count: dashboard.readArticleCount }}
              components={{ highlight: <Highlight /> }}
            />
          </ReadCount>
        )}
        {!dashboard && isDashboardError && (
          <ErrorMessage>
            {t('my.activity.summary.readCountFailed')}
          </ErrorMessage>
        )}
        {!dashboard && !isDashboardError && (
          <Skeleton width="160px" height="30px" />
        )}
        {comparison && (
          <ComparisonChip
            ref={observeExposure('reading_stat_viewed', {
              ...viewMonth,
              stat: 'monthly_comparison',
              data_state: 'ready',
            })}
            tone={comparison.tone}
          >
            {comparison.text}
          </ComparisonChip>
        )}
      </Headline>

      <RankList isMobile={isMobile}>
        {!isRankAvailable && (
          <RankNoticeWrapper>
            <RankHistoryNotice />
          </RankNoticeWrapper>
        )}
        {isRankAvailable && (
          <>
            <RankItem
              ref={observeExposure('reading_stat_viewed', {
                ...viewMonth,
                stat: 'reading_rank',
                data_state: readingRank ? 'ready' : 'no_rank',
              })}
            >
              <RankLabel>
                <CrownIcon width={16} height={16} aria-hidden="true" />
                {t('my.activity.summary.readingKing')}
              </RankLabel>
              <RankValue>
                {readingRank
                  ? t('my.activity.summary.rank', { rank: readingRank.rank })
                  : '-'}
              </RankValue>
              <RankDescription>{readingRankDescription}</RankDescription>
            </RankItem>
            <RankItem
              ref={observeExposure('reading_stat_viewed', {
                ...viewMonth,
                stat: 'streak_rank',
                data_state: streakRank ? 'ready' : 'no_rank',
              })}
              hasDivider
            >
              <RankLabel>
                <StreakIcon width={16} height={16} aria-hidden="true" />
                {t('my.activity.summary.streakKing')}
                <StreakRuleHelp />
              </RankLabel>
              <RankValue>
                {streakRank
                  ? t('my.activity.summary.rank', { rank: streakRank.rank })
                  : '-'}
              </RankValue>
              <RankDescription>{streakRankDescription}</RankDescription>
            </RankItem>
          </>
        )}
      </RankList>
    </Container>
  );
};

export default ReadingSummary;

const Container = styled.section<{ isMobile: boolean }>`
  padding: ${({ isMobile }) => (isMobile ? '20px 16px 16px' : '24px')};
  border-radius: 16px;

  display: flex;
  gap: ${({ isMobile }) => (isMobile ? '16px' : '24px')};
  flex-direction: ${({ isMobile }) => (isMobile ? 'column' : 'row')};
  align-items: ${({ isMobile }) => (isMobile ? 'stretch' : 'center')};
  justify-content: space-between;

  background-color: ${({ theme }) => `${theme.colors.primaryBomBom}10`};
`;

// 좁은 폭에서는 비교 라벨이 제목 아래 줄로 내려간다.
const Headline = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px 8px;
  flex-wrap: wrap;
  align-items: center;
`;

const ReadCount = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t9Bold};
`;

const ErrorMessage = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const Highlight = styled.span`
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

// 더 읽은 달만 주황으로 두고, 덜 읽었거나 같은 달은 회색으로 담담하게 보여 준다.
const ComparisonChip = styled.span<{ tone: ComparisonTone }>`
  padding: 4px 8px;
  border-radius: 8px;

  background-color: ${({ tone, theme }) =>
    tone === 'up' ? theme.colors.primaryInfo : theme.colors.white};
  color: ${({ tone, theme }) =>
    tone === 'up' ? theme.colors.primaryBomBom : theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Bold};
  white-space: nowrap;
`;

const RankList = styled.div<{ isMobile: boolean }>`
  width: ${({ isMobile }) => (isMobile ? 'auto' : '400px')};
  border-radius: 12px;

  display: grid;
  flex-shrink: 0;

  background-color: ${({ theme }) => theme.colors.white};

  grid-template-columns: repeat(2, minmax(0, 1fr));
`;

const RankNoticeWrapper = styled.div`
  padding: 16px;
  grid-column: 1 / -1;
`;

const RankItem = styled.div<{ hasDivider?: boolean }>`
  padding: 12px 16px;
  border-left: ${({ hasDivider, theme }) =>
    hasDivider ? `1px solid ${theme.colors.dividers}` : 'none'};

  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const RankLabel = styled.span`
  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};

  > svg {
    flex-shrink: 0;
    color: ${({ theme }) => theme.colors.primaryBomBom};
  }
`;

const RankValue = styled.span`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

// 글자가 커져도 옆 칸을 침범하지 않도록 줄바꿈을 허용한다.
const RankDescription = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;
