import { monthlyReportQueries } from '@bombom/shared/apis/monthlyreport';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ActivityBlock from './ActivityBlock';
import { trackReadingActivityInteraction } from '../../utils/trackReadingActivity';
import {
  getCurrentViewMonth,
  getDaysInViewMonth,
  toMonthKey,
} from '../../utils/viewMonth';
import { useClickOutsideRef } from '@/hooks/useClickOutsideRef';
import { useLocale } from '@/libs/i18n/useLocale';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { formatMonthDayLabel } from '@/utils/date';
import type { ViewMonth } from '../../types/viewMonth';

type ReadLevel = 0 | 1 | 2 | 3;

interface ReadingCalendarProps {
  viewMonth: ViewMonth;
}

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
const LEGEND_LEVELS: ReadLevel[] = [1, 2, 3];

const getReadLevel = (readCount: number): ReadLevel => {
  if (readCount >= 5) return 3;
  if (readCount >= 3) return 2;
  if (readCount >= 1) return 1;
  return 0;
};

const ReadingCalendar = ({ viewMonth }: ReadingCalendarProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const device = useDevice();
  const isPC = device === 'pc';
  const { year, month } = viewMonth;
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const clearSelectedDay = useCallback(() => setSelectedDay(null), []);
  // 날짜를 고른 동안에만 바깥 클릭을 듣고, 바깥을 누르면 툴팁을 닫는다.
  const dayGridRef = useClickOutsideRef<HTMLDivElement>(
    selectedDay === null ? null : clearSelectedDay,
  );
  const { data: calendar, isError } = useQuery(
    monthlyReportQueries.getReadingCalendar({ year, month }),
  );

  // 이미 받은 데이터가 있으면 다시 받기에 실패해도 그 데이터를 보여 준다.
  const isFailed = isError && !calendar;
  const today = new Date();
  const isCurrentMonth =
    toMonthKey(viewMonth) === toMonthKey(getCurrentViewMonth());
  const daysInMonth = getDaysInViewMonth(viewMonth);
  const lastPastDay = isCurrentMonth ? today.getDate() : daysInMonth;
  const leadingBlankCount = new Date(year, month - 1, 1).getDay();

  const readCountByDay = new Map(
    (calendar ?? []).map(({ date, readCount }) => [
      Number(date.slice(-2)),
      readCount,
    ]),
  );
  const readCounts = Array.from(
    { length: daysInMonth },
    (_, index) => readCountByDay.get(index + 1) ?? 0,
  );
  const readDayCount = readCounts.filter((readCount) => readCount > 0).length;
  const activeDay = hoveredDay ?? selectedDay;

  return (
    <ActivityBlock
      title={
        <>
          {t('my.activity.calendar.title')}
          <TitleDivider aria-hidden="true" />
          <ReadDayCount>
            {isFailed
              ? '-'
              : t('my.activity.calendar.dayCount', { count: readDayCount })}
          </ReadDayCount>
        </>
      }
      action={
        <Legend aria-hidden="true">
          {t('my.activity.calendar.less')}
          {LEGEND_LEVELS.map((level) => (
            <LegendDot key={level} level={level} />
          ))}
          {t('my.activity.calendar.more')}
        </Legend>
      }
    >
      <Container
        ref={
          calendar
            ? observeExposure('reading_stat_viewed', {
                stat: 'calendar',
                ...viewMonth,
                data_state: !readCounts.some(Boolean) ? 'empty' : 'ready',
              })
            : isFailed
              ? observeExposure('screen_state_viewed', {
                  ...viewMonth,
                  state: 'error',
                  stat: 'calendar',
                })
              : undefined
        }
      >
        {isFailed && (
          <ErrorMessage>{t('my.activity.calendar.failed')}</ErrorMessage>
        )}
        {!isFailed && (
          <CalendarWrapper>
            <WeekdayRow aria-hidden="true">
              {WEEKDAYS.map((weekday) => (
                <Weekday key={weekday}>
                  {t(`shared.weekdays.${weekday}`)}
                </Weekday>
              ))}
            </WeekdayRow>
            <DayGrid
              ref={dayGridRef}
              onPointerLeave={() => setHoveredDay(null)}
            >
              {Array.from({ length: leadingBlankCount }, (_, index) => (
                <BlankCell key={`blank-${index}`} />
              ))}
              {readCounts.map((readCount, index) => {
                const day = index + 1;
                const isFuture = day > lastPastDay;
                const isToday = isCurrentMonth && day === today.getDate();

                return (
                  <DayButton
                    key={day}
                    type="button"
                    disabled={isFuture}
                    aria-pressed={day === selectedDay}
                    aria-label={`${t('my.activity.calendar.dayLabel', {
                      date: formatMonthDayLabel(month, day, locale),
                      status: isFuture
                        ? t('my.activity.calendar.future')
                        : t('my.activity.calendar.readCount', {
                            count: readCount,
                          }),
                    })}${isToday ? t('my.activity.calendar.todaySuffix') : ''}`}
                    onClick={() => {
                      if (day !== selectedDay) {
                        trackPostHogEvent('reading_calendar_date_selected', {
                          ...viewMonth,
                          day,
                          count: readCount,
                        });
                        trackReadingActivityInteraction('달력 날짜 선택');
                      }
                      setSelectedDay(day === selectedDay ? null : day);
                    }}
                    // 화면 폭과 관계없이 마우스를 올리면 툴팁을 보여 준다.
                    // 터치는 hover가 남지 않도록 탭(선택)으로만 보여 준다.
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse' && !isFuture) {
                        setHoveredDay(day);
                      }
                    }}
                    onFocus={isPC ? () => setHoveredDay(day) : undefined}
                    onBlur={isPC ? () => setHoveredDay(null) : undefined}
                  >
                    <DayCircle
                      level={getReadLevel(readCount)}
                      isSelected={day === selectedDay}
                      isHovered={day === hoveredDay}
                      isFuture={isFuture}
                      isToday={isToday}
                    >
                      {day}
                    </DayCircle>
                    {day === activeDay && (
                      <DayTooltip role="tooltip">
                        {readCount > 0
                          ? t('my.activity.calendar.readCount', {
                              count: readCount,
                            })
                          : t('my.activity.calendar.notRead')}
                      </DayTooltip>
                    )}
                  </DayButton>
                );
              })}
            </DayGrid>
          </CalendarWrapper>
        )}
      </Container>
    </ActivityBlock>
  );
};

export default ReadingCalendar;

const Container = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 16px;

  display: flex;
  flex: 1;
  flex-direction: column;
`;

const ErrorMessage = styled.p`
  margin: 0;
  padding: 16px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;

const CalendarWrapper = styled.div`
  padding: 16px 12px 12px;

  display: flex;
  gap: 8px;
  flex: 1;
  flex-direction: column;
`;

const TitleDivider = styled.span`
  width: 1px;
  height: 16px;
  margin: 0 8px;

  display: inline-block;

  background-color: ${({ theme }) => theme.colors.stroke};
  vertical-align: middle;
`;

const ReadDayCount = styled.span`
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const Legend = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const LegendDot = styled.span<{ level: ReadLevel }>`
  width: 12px;
  height: 12px;
  border-radius: 50%;

  background-color: ${({ level, theme }) =>
    level === 3
      ? theme.colors.primaryBomBom
      : level === 2
        ? theme.colors.primaryLight
        : theme.colors.primaryInfo};
`;

const WeekdayRow = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
`;

const Weekday = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  text-align: center;
`;

const DayGrid = styled.div`
  display: grid;

  grid-template-columns: repeat(7, minmax(0, 1fr));
  row-gap: 4px;
`;

const BlankCell = styled.span`
  height: 44px;
`;

const DayButton = styled.button`
  position: relative;
  height: 44px;
  padding: 0;
  border: none;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: transparent;

  cursor: pointer;

  &:disabled {
    cursor: default;
  }
`;

// 오늘은 Today 연속 읽기 바처럼 점선 원으로 표시한다.
const DayCircle = styled.span<{
  level: ReadLevel;
  isSelected: boolean;
  isHovered: boolean;
  isFuture: boolean;
  isToday: boolean;
}>`
  width: 36px;
  height: 36px;
  border: ${({ level, isToday, theme }) => {
    if (!isToday) return 'none';
    return `1px dashed ${level === 3 ? theme.colors.white : theme.colors.primaryBomBom}`;
  }};
  border-radius: 50%;
  box-shadow: ${({ isSelected, isHovered, theme }) => {
    if (isSelected) {
      return `0 0 0 2px ${theme.colors.white}, 0 0 0 4px ${theme.colors.primaryBomBom}`;
    }
    if (isHovered) {
      return `0 0 0 2px ${theme.colors.white}, 0 0 0 4px ${theme.colors.stroke}`;
    }
    return 'none';
  }};

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ level, theme }) => {
    if (level === 3) return theme.colors.primaryBomBom;
    if (level === 2) return theme.colors.primaryLight;
    if (level === 1) return theme.colors.primaryInfo;
    return 'transparent';
  }};
  color: ${({ level, isFuture, theme }) => {
    if (isFuture) return theme.colors.disabledText;
    if (level === 3) return theme.colors.white;
    return theme.colors.textPrimary;
  }};
  font: ${({ level, isSelected, isToday, theme }) =>
    level === 3 || isSelected || isToday
      ? theme.fonts.t4Bold
      : theme.fonts.t4Regular};

  box-sizing: border-box;
`;

const DayTooltip = styled.span`
  position: absolute;
  bottom: calc(100% + 4px);
  left: 50%;
  z-index: ${({ theme }) => theme.zIndex.elevated};
  padding: 8px 12px;
  border-radius: 8px;

  background-color: ${({ theme }) => theme.colors.black};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t3Regular};
  white-space: nowrap;

  pointer-events: none;
  transform: translateX(-50%);
`;
