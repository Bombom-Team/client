import { theme } from '@bombom/shared/theme';
import styled from '@emotion/styled';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import BookStack from '@/components/BookStack/BookStack';
import { getCurrentLocale } from '@/libs/i18n/currentLocale';
import { scaleByReducedFontScale } from '@/libs/webview/appFontScale';
import { getRoundedPercents } from '@/pages/my-page/utils/roundedPercents';
import { formatMonthLabel, formatYearMonthLabel } from '@/utils/date';
import { crossedMilestones } from '@/utils/readingVolume';
import { recapFontSize } from '@/utils/recapFontSize';
import type { Recap } from '@/apis/recap/recap.api';

type Reading = Recap['reading'];
const colors = [
  theme.colors.primaryBomBom,
  theme.colors.chartBlue,
  theme.colors.chartGreen,
  theme.colors.chartYellow,
  '#b8b4ab',
];
export const monthLabel = (month: string, monthly: Reading['monthly']) => {
  const year = month.slice(0, 4);
  const locale = getCurrentLocale();
  const number = Number(month.slice(-2));
  return monthly.some((item) => !item.yearMonth.startsWith(year))
    ? formatYearMonthLabel(Number(year), number, locale)
    : formatMonthLabel(number, locale);
};

export const Cumulative = ({
  articleCount,
  monthly,
  characters,
}: Reading & { characters: string }) => {
  const { t } = useTranslation();
  let count = 0;
  const points = monthly.map(({ yearMonth, readCount }, index) => {
    const before = count;
    count += readCount;
    return {
      yearMonth,
      x: ((index + 1) * 390) / monthly.length,
      y: 167 - (count * 142) / articleCount,
      milestones: crossedMilestones(before, count),
    };
  });
  const milestoneMonths = points.filter((point) => point.milestones.length);
  const path = `M0 167 ${points.map((p) => `L${p.x} ${p.y}`).join(' ')}`;
  return (
    <>
      <Totals>
        <div>
          <TotalCount digits={String(articleCount).length}>
            {articleCount.toLocaleString()}
            <span>{t('recap.issueUnit', { count: articleCount })}</span>
          </TotalCount>
          <strong>{t('recap.chars', { amount: characters })}</strong>
        </div>
        <BookStack />
      </Totals>
      <svg role="img" aria-label={t('recap.chart')} viewBox="-8 0 408 185">
        <path d={`${path} V167 Z`} fill="#ffeadb" />
        <path
          d={path}
          fill="none"
          stroke={colors[0]}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {points.map((point) => (
          <circle
            key={point.yearMonth}
            cx={point.x}
            cy={point.y}
            r={point.milestones.length ? 7 : 4}
            fill={colors[0]}
            stroke="white"
            strokeWidth="2"
          />
        ))}
      </svg>
      <small>
        {milestoneMonths
          .map(({ yearMonth, milestones }) => {
            const last = milestones.at(-1);
            const label =
              milestones.length > 2
                ? `${milestones[0]?.toLocaleString()}~${last?.toLocaleString()}`
                : milestones.map((value) => value.toLocaleString()).join(', ');
            return t('recap.milestone', {
              month: monthLabel(yearMonth, monthly),
              amount: label,
            });
          })
          .join('  /  ') || t('recap.chartEmpty')}
      </small>
    </>
  );
};

export const Categories = ({ categories }: Pick<Reading, 'categories'>) => {
  const percentages = getRoundedPercents(categories.map((c) => c.readCount));
  let start = 0;
  const stops = percentages.map((percent, i) => {
    const from = start;
    start += percent;
    return `${colors[i]} ${from}% ${start}%`;
  });
  return (
    <Split>
      <Ring style={{ background: `conic-gradient(${stops.join(',')})` }}>
        <strong>{percentages[0]}%</strong>
      </Ring>
      <div>
        {categories.map(({ categoryId, name }, i) => (
          <Line key={categoryId ?? 'other'}>
            <i style={{ background: colors[i] }} />
            <CategoryLabel>
              {name.split('/').map((part, index) => (
                <span key={index}>
                  {index > 0 && '/'}
                  {index > 0 && <wbr />}
                  {part}
                </span>
              ))}
            </CategoryLabel>
            <b>{percentages[i]}%</b>
          </Line>
        ))}
      </div>
    </Split>
  );
};

export const Monthly = ({ monthly }: Reading) => {
  const { t } = useTranslation();
  const max = Math.max(...monthly.map((m) => m.readCount));
  const [selected, setSelected] = useState(
    monthly.findIndex((m) => m.readCount === max),
  );
  const current = monthly[selected];
  return (
    <>
      {current && (
        <p aria-live="polite">
          {t('recap.selected', {
            month: monthLabel(current.yearMonth, monthly),
          })}{' '}
          <b>{t('recap.issueCount', { count: current.readCount })}</b>
        </p>
      )}
      <Bars>
        {monthly.map(({ yearMonth, readCount }, i) => (
          <button
            key={yearMonth}
            aria-label={monthLabel(yearMonth, monthly)}
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
          >
            <span style={{ height: `${(readCount * 78) / max}%` }} />
            {Number(yearMonth.slice(-2))}
          </button>
        ))}
      </Bars>
      <small>{t('recap.bars')}</small>
    </>
  );
};

export const Big = styled.div`
  color: ${({ theme }) => theme.colors.primaryBomBom};

  /* 차트의 숫자는 고정된 너비 안에서 앱의 큰 글자 상한을 따른다. */
  font:
    900 ${recapFontSize(4, 2, '5vw', 7)} / 1 Arial,
    sans-serif;
  letter-spacing: -0.07em;

  span {
    margin-left: 6px;

    font-size: 0.34em;
    letter-spacing: 0;
  }
`;
const Bars = styled.div`
  height: clamp(140px, 24vh, 235px);

  display: flex;
  gap: 4px;

  overflow-x: auto;

  button {
    display: flex;
    gap: 8px;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: end;

    font: ${({ theme }) => theme.fonts.t3Bold};

    /* 월별 축의 두 자리 숫자를 같은 높이로 유지한다. */
    font-size: ${scaleByReducedFontScale('0.75rem')};
    line-height: 1.3;
    white-space: nowrap;
  }

  span {
    width: 100%;
    min-height: 3px;
    max-width: 38px;
    border-radius: 6px 6px 0 0;

    background: #f9c5a4;
  }

  button[aria-pressed='true'] span,
  button:hover span {
    background: ${theme.colors.primaryBomBom};
  }
`;
const Split = styled.div`
  min-height: 195px;

  display: grid;
  gap: 16px 6%;
  align-items: center;

  grid-template-columns: repeat(auto-fit, minmax(min(100%, 7rem), 1fr));
`;

const CategoryLabel = styled.span`
  overflow-wrap: anywhere;
  text-wrap: balance;
  word-break: normal;
`;

const Ring = styled.div`
  width: min(100%, 13rem);
  border-radius: 50%;

  display: grid;
  justify-self: center;

  aspect-ratio: 1;
  place-items: center;

  strong {
    width: 68%;
    border-radius: 50%;

    display: grid;

    background: #fffdf9;
    font: 800 ${recapFontSize(1.25, 0.75, '2vw', 2.5)} Arial, sans-serif;

    aspect-ratio: 1;
    place-items: center;
  }
`;
export const Line = styled.div`
  padding: 10px 0;

  display: flex;
  gap: 8px;
  align-items: center;

  font: ${({ theme }) => theme.fonts.t5Bold};

  i {
    width: 10px;
    height: 10px;
    border-radius: 50%;

    flex-shrink: 0;
  }

  em, img {
    flex-shrink: 0;
  }

  b {
    margin-left: auto;
    white-space: nowrap;
  }
`;

const TotalCount = styled(Big)<{ digits: number }>`
  font-size: min(${recapFontSize(4, 2, '5vw', 7)}, ${({ digits }) => 110 / (digits + 1)}cqi);
  white-space: nowrap;
`;

const Totals = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  container-type: inline-size;

  svg {
    width: 40%;
  }

  strong {
    margin-top: 8px;

    display: block;

    font: ${({ theme }) => theme.fonts.t6Bold};
  }
`;
