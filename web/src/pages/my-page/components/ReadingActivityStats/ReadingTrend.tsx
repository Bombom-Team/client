import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ActivityBlock from './ActivityBlock';
import RankHistoryNotice from './RankHistoryNotice';
import { TREND_MONTH_COUNT } from '../../constants/readingActivity';
import { useRankByMonth } from '../../hooks/useRankByMonth';
import { trackReadingActivityInteraction } from '../../utils/trackReadingActivity';
import {
  getCurrentViewMonth,
  isWithinRecentMonths,
  shiftViewMonth,
  toMonthKey,
} from '../../utils/viewMonth';
import { useLocale } from '@/libs/i18n/useLocale';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { scaleByReducedFontScale } from '@/libs/webview/appFontScale';
import { formatMonthLabel } from '@/utils/date';
import type { ViewMonth } from '../../types/viewMonth';

type TrendMetric = 'reading' | 'streak';

interface ReadingTrendProps {
  viewMonth: ViewMonth;
}

// 분석 이벤트 이름에만 쓴다. 화면 문구는 번역 파일(my.activity.trend.metrics)에 있다.
const METRIC_LABEL: Record<TrendMetric, string> = {
  reading: '다독왕',
  streak: '연속왕',
};
const METRICS: TrendMetric[] = ['reading', 'streak'];
// 점 위·아래에 두 줄 라벨(값, 순위)이 들어갈 자리
const RANK_LABEL_SPACE = 40;
const RANK_BOTTOM_SPACE = 40;
const POINT_GAP = 100;

// 기록이 없는 달에서 선을 끊는다. 빈 달을 건너 양옆 달을 바로 이으면 없는 추세가 보이기 때문이다.
const splitLineSegments = (points: (string | null)[]) => {
  const segments: string[][] = [[]];

  points.forEach((point) => {
    if (point === null) {
      segments.push([]);
      return;
    }
    segments.at(-1)?.push(point);
  });

  return segments
    .filter((segment) => segment.length > 1)
    .map((segment) => segment.join(' '));
};

const ReadingTrend = ({ viewMonth }: ReadingTrendProps) => {
  const { t } = useTranslation();
  const locale = useLocale();

  const formatValue = (valueMetric: TrendMetric, value: number) =>
    valueMetric === 'reading'
      ? t('my.activity.trend.readCount', { count: value })
      : t('my.activity.trend.streakDays', { count: value });

  // 그래프 라벨에는 짧게 쓴다. 화면 낭독기는 formatValue의 긴 문구로 읽는다.
  const formatShortValue = (valueMetric: TrendMetric, value: number) =>
    valueMetric === 'reading'
      ? t('my.activity.trend.readCountShort', { count: value })
      : t('my.activity.trend.streakDaysShort', { count: value });
  const device = useDevice();
  const isPC = device === 'pc';
  const viewMonthKey = toMonthKey(viewMonth);
  const [metric, setMetric] = useState<TrendMetric>('reading');
  const { rankByMonth } = useRankByMonth();

  const currentMonth = getCurrentViewMonth();
  const trends = Array.from({ length: TREND_MONTH_COUNT }, (_, index) => {
    const trendMonth = shiftViewMonth(
      currentMonth,
      index - (TREND_MONTH_COUNT - 1),
    );
    const monthKey = toMonthKey(trendMonth);

    return {
      monthKey,
      month: trendMonth.month,
      record: rankByMonth[monthKey]?.[metric],
    };
  });

  const ranks = trends.flatMap(({ record }) => (record ? [record.rank] : []));
  const bestRank = Math.min(...ranks);
  const worstRank = Math.max(...ranks);
  const rankTrackHeight = isPC ? 240 : 160;

  // 1위가 위로 오도록 순위가 낮을수록(숫자가 클수록) 아래에 찍는다.
  const getRankY = (rank: number) => {
    const rate =
      worstRank === bestRank ? 0.5 : (rank - bestRank) / (worstRank - bestRank);

    return (
      RANK_LABEL_SPACE +
      rate * (rankTrackHeight - RANK_LABEL_SPACE - RANK_BOTTOM_SPACE)
    );
  };
  const lineSegments = splitLineSegments(
    trends.map(({ record }, index) =>
      record
        ? `${index * POINT_GAP + POINT_GAP / 2},${getRankY(record.rank)}`
        : null,
    ),
  );

  // 위에서 보고 있는 달을 강조한다. 최근 6개월 밖의 달을 보고 있으면 이번 달을 강조하고 안내를 띄운다.
  const isViewMonthInTrend = isWithinRecentMonths(viewMonth, TREND_MONTH_COUNT);
  const highlightedMonthKey = isViewMonthInTrend
    ? viewMonthKey
    : toMonthKey(currentMonth);

  return (
    <ActivityBlock
      title={t('my.activity.trend.title')}
      action={
        <MetricToggle
          role="group"
          aria-label={t('my.activity.trend.metricLabel')}
        >
          {METRICS.map((item) => (
            <MetricButton
              key={item}
              type="button"
              isActive={item === metric}
              aria-pressed={item === metric}
              onClick={() => {
                if (item !== metric) {
                  trackPostHogEvent('reading_trend_metric_changed', {
                    ...viewMonth,
                    metric: item,
                  });
                  trackReadingActivityInteraction(
                    `순위 ${METRIC_LABEL[item]} 보기`,
                  );
                }
                setMetric(item);
              }}
            >
              {t(`my.activity.trend.metrics.${item}`)}
            </MetricButton>
          ))}
        </MetricToggle>
      }
    >
      <Container>
        {!isViewMonthInTrend && (
          <NoticeWrapper>
            <RankHistoryNotice />
          </NoticeWrapper>
        )}
        <ChartWrapper
          ref={observeExposure('reading_stat_viewed', {
            stat: 'trend',
            ...viewMonth,
            metric,
            data_state: ranks.length ? 'ready' : 'no_rank',
          })}
        >
          <RankLine
            viewBox={`0 0 ${TREND_MONTH_COUNT * POINT_GAP} ${rankTrackHeight}`}
            preserveAspectRatio="none"
            trackHeight={rankTrackHeight}
            aria-hidden="true"
          >
            {lineSegments.map((points) => (
              <polyline
                key={points}
                points={points}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </RankLine>

          {trends.map(({ monthKey, month, record }, index) => {
            const isHighlighted = monthKey === highlightedMonthKey;
            const monthLabel = formatMonthLabel(month, locale);
            // 양옆보다 낮은 점(골짜기)은 라벨을 점 아래에 둔다. 위에 두면 양옆에서 올라오는 선이 라벨을 가로지른다.
            const neighborRanks = [trends[index - 1], trends[index + 1]]
              .map((trend) => trend?.record?.rank)
              .filter((rank): rank is number => rank !== undefined);
            const isValley =
              !!record &&
              neighborRanks.length > 0 &&
              neighborRanks.every((rank) => record.rank > rank);

            return (
              <MonthItem key={monthKey}>
                <ScreenReaderText>
                  {record
                    ? t('my.activity.trend.record', {
                        month: monthLabel,
                        rank: record.rank,
                        value: formatValue(metric, record.value),
                      })
                    : t('my.activity.trend.noRecord', { month: monthLabel })}
                </ScreenReaderText>
                <RankTrack trackHeight={rankTrackHeight} aria-hidden="true">
                  {record && (
                    <RankPoint top={getRankY(record.rank)}>
                      <RankDot isHighlighted={isHighlighted} />
                      <PointLabel isBelow={isValley}>
                        <ValueText>
                          {formatShortValue(metric, record.value)}
                        </ValueText>
                        <RankChip isHighlighted={isHighlighted}>
                          {t('my.activity.trend.rank', { rank: record.rank })}
                        </RankChip>
                      </PointLabel>
                    </RankPoint>
                  )}
                </RankTrack>
                <MonthLabel isHighlighted={isHighlighted} aria-hidden="true">
                  {monthLabel}
                </MonthLabel>
              </MonthItem>
            );
          })}
        </ChartWrapper>
      </Container>
    </ActivityBlock>
  );
};

export default ReadingTrend;

const Container = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 16px;

  display: flex;
  flex: 1;
  flex-direction: column;
`;

const NoticeWrapper = styled.div`
  padding: 16px 16px 0;
`;

const MetricToggle = styled.div`
  padding: 2px;
  border-radius: 32px;

  display: flex;
  gap: 4px;

  background-color: ${({ theme }) => theme.colors.dividers};
`;

const MetricButton = styled.button<{ isActive: boolean }>`
  padding: 8px 12px;
  border: none;
  border-radius: 32px;

  background-color: ${({ isActive, theme }) =>
    isActive ? theme.colors.white : 'transparent'};
  color: ${({ isActive, theme }) =>
    isActive ? theme.colors.textPrimary : theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t4Bold};

  cursor: pointer;
  transition:
    background-color 0.2s,
    color 0.2s;
`;

const ChartWrapper = styled.ol`
  position: relative;
  margin: 0;
  padding: 48px 12px 16px;

  display: flex;
  flex: 1;
  align-items: flex-start;

  list-style: none;
`;

const RankLine = styled.svg<{ trackHeight: number }>`
  position: absolute;
  top: 48px;
  right: 12px;
  left: 12px;
  width: calc(100% - 24px);
  height: ${({ trackHeight }) => `${trackHeight}px`};

  pointer-events: none;

  polyline {
    fill: none;
    stroke: ${({ theme }) => theme.colors.primaryBomBom};
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 2;
  }
`;

const MonthItem = styled.li`
  position: relative;
  min-width: 0;

  display: flex;
  gap: 4px;
  flex: 1;
  flex-direction: column;
  align-items: center;
`;

// 화면 낭독기에만 읽히는 달별 요약. 그래프 글자는 aria-hidden으로 가린다.
const ScreenReaderText = styled.span`
  overflow: hidden;
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;

  white-space: nowrap;

  clip: rect(0, 0, 0, 0);
`;

const RankTrack = styled.span<{ trackHeight: number }>`
  position: relative;
  width: 100%;
  height: ${({ trackHeight }) => `${trackHeight}px`};
  margin-bottom: 4px;
`;

// 점의 중심을 선 위 좌표(top)에 맞춘다. 라벨은 점을 기준으로 따로 띄워서
// 글자 크기가 바뀌어도 점이 선에서 떨어지지 않는다.
const RankPoint = styled.span<{ top: number }>`
  position: absolute;
  top: ${({ top }) => `${top}px`};
  left: 50%;
  width: 8px;
  height: 8px;

  display: flex;

  transform: translate(-50%, -50%);
`;

// 위 줄은 값(작은 회색), 아래 줄은 순위(굵게)로 두어 두 값을 크기·굵기·색으로 구분한다.
const PointLabel = styled.span<{ isBelow: boolean }>`
  position: absolute;
  top: ${({ isBelow }) => (isBelow ? 'calc(100% + 4px)' : 'auto')};
  bottom: ${({ isBelow }) => (isBelow ? 'auto' : 'calc(100% + 4px)')};
  left: 50%;

  display: flex;
  flex-direction: column;
  align-items: center;

  transform: translateX(-50%);
`;

const ValueText = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t2Regular};
  white-space: nowrap;
`;

// 순위는 둥근 네모 라벨로 감싸 값(위 줄)과 구분하고, 보고 있는 달은 주황으로 채운다.
// 라벨 바탕이 아래 선을 가려서 선이 글자를 지나가도 읽힌다.
const RankChip = styled.span<{ isHighlighted: boolean }>`
  /* 좌우 여백은 1배에서 8px, 글자가 커질수록 줄어 4px까지. 좁은 폭에서 이웃 라벨과 맞닿지 않게 한다. */
  padding: 2px 8px;
  padding: 2px clamp(4px, calc(22px - 1lh), 8px);
  border-radius: 8px;

  background-color: ${({ isHighlighted, theme }) =>
    isHighlighted ? theme.colors.primaryBomBom : theme.colors.dividers};
  color: ${({ isHighlighted, theme }) =>
    isHighlighted ? theme.colors.white : theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Bold};
  white-space: nowrap;
`;

const RankDot = styled.span<{ isHighlighted: boolean }>`
  width: 8px;
  height: 8px;
  border: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
  border-radius: 50%;

  background-color: ${({ isHighlighted, theme }) =>
    isHighlighted ? theme.colors.primaryBomBom : theme.colors.white};

  box-sizing: border-box;
`;

// 점 아래에 둔 라벨은 글자가 커지면 RANK_BOTTOM_SPACE(40px)보다 길어져 월 이름과 겹친다.
// 두 줄 라벨 높이(약 2.2lh)에서 40px을 뺀 만큼 월 이름을 내린다. 1배에서는 0이다.
const MonthLabel = styled.span<{ isHighlighted: boolean }>`
  margin-top: max(0px, calc(2.2lh - 40px));

  color: ${({ isHighlighted, theme }) =>
    isHighlighted ? theme.colors.textPrimary : theme.colors.textSecondary};
  font: ${({ isHighlighted, theme }) =>
    isHighlighted ? theme.fonts.t4Bold : theme.fonts.t4Regular};

  /* 칸 폭이 고정이라 글자가 커지면 이웃 달과 붙는다. 하단 탭 라벨처럼 낮은 상한까지만 키운다. */
  font-size: ${scaleByReducedFontScale('0.8125rem')};
  white-space: nowrap;
`;
