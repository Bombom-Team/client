import { myPageQueries } from '@bombom/shared/apis/mypage';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import FrequentNewsletters from './ReadingActivityStats/FrequentNewsletters';
import MonthNavigator from './ReadingActivityStats/MonthNavigator';
import ReadCategoryStats from './ReadingActivityStats/ReadCategoryStats';
import ReadingCalendar from './ReadingActivityStats/ReadingCalendar';
import ReadingSummary from './ReadingActivityStats/ReadingSummary';
import ReadingTrend from './ReadingActivityStats/ReadingTrend';
import { trackReadingActivityInteraction } from '../utils/trackReadingActivity';
import {
  getCurrentViewMonth,
  getRestoredMonth,
  getViewMonthFromDate,
  shiftViewMonth,
  toMonthKey,
} from '../utils/viewMonth';
import RecapBanner from '@/components/RecapBanner/RecapBanner';
import { useAuth } from '@/contexts/AuthContext';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { MemberViewMonth } from '../types/viewMonth';

const ReadingActivitySection = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';
  const recapMonth = useLocation({
    select: (location) => location.state.recapMonth,
  });
  const { userProfile } = useAuth();
  const { data: joinDays } = useQuery(myPageQueries.getMemberJoinDays());
  const [selectedMonth, setSelectedMonth] = useState<MemberViewMonth>();
  const viewMonth =
    getRestoredMonth(
      selectedMonth ?? recapMonth,
      userProfile?.id,
      joinDays?.joinedAt,
    ) ?? getCurrentViewMonth();

  const monthKey = toMonthKey(viewMonth);
  const canMoveNext = monthKey < toMonthKey(getCurrentViewMonth());
  // 가입한 달보다 앞으로는 이동하지 않는다. 가입일을 받기 전에는 막아 가입 전 달로 넘어가지 않게 한다.
  const canMovePrev =
    !!joinDays &&
    monthKey > toMonthKey(getViewMonthFromDate(joinDays.joinedAt));

  const moveMonth = (offset: number) => {
    if (!userProfile) return;
    const nextMonth = shiftViewMonth(viewMonth, offset);
    trackPostHogEvent('reading_activity_month_changed', {
      ...nextMonth,
      direction: offset < 0 ? 'previous' : 'next',
    });
    setSelectedMonth({ memberId: userProfile.id, viewMonth: nextMonth });
  };

  return (
    <Container
      ref={observeExposure('my_page_section_viewed', {
        section: 'reading_activity',
      })}
    >
      <Header>
        <TitleWrapper>
          <Title>{t('my.activity.title')}</Title>
          {device === 'mobile' && joinDays && (
            <Description
              ref={observeExposure('reading_stat_viewed', {
                stat: 'membership_days',
                data_state: 'ready',
              })}
            >
              {t('my.activity.daysTogether', {
                days: joinDays.daysSinceJoined,
              })}
            </Description>
          )}
        </TitleWrapper>
        <MonthNavigator
          viewMonth={viewMonth}
          canMovePrev={canMovePrev}
          canMoveNext={canMoveNext}
          onMovePrev={() => {
            trackReadingActivityInteraction('이전 달');
            moveMonth(-1);
          }}
          onMoveNext={() => {
            trackReadingActivityInteraction('다음 달');
            moveMonth(1);
          }}
        />
      </Header>

      <RecapBanner
        activityMonth={
          userProfile ? { memberId: userProfile.id, viewMonth } : undefined
        }
      />
      <ReadingSummary viewMonth={viewMonth} />

      <BlockGrid isPC={isPC}>
        <ReadingCalendar key={`calendar-${monthKey}`} viewMonth={viewMonth} />
        <ReadingTrend viewMonth={viewMonth} />
      </BlockGrid>

      <BlockGrid isPC={isPC}>
        <FrequentNewsletters viewMonth={viewMonth} />
        <ReadCategoryStats key={`category-${monthKey}`} viewMonth={viewMonth} />
      </BlockGrid>
    </Container>
  );
};

export default ReadingActivitySection;

const Container = styled.section`
  width: 100%;

  display: flex;
  gap: 20px;
  flex-direction: column;
`;

// 글자가 커져 제목과 월 이동이 한 줄에 안 들어가면 월 이동을 다음 줄로 내린다.
const Header = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
`;

const TitleWrapper = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const Title = styled.h2`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t9Bold};
`;

const Description = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;

const BlockGrid = styled.div<{ isPC: boolean }>`
  display: grid;
  gap: 20px;

  grid-template-columns: ${({ isPC }) =>
    isPC ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)'};
`;
