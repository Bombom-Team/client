import { monthlyReportQueries } from '@bombom/shared/apis/monthlyreport';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import ActivityBlock from './ActivityBlock';
import { FREQUENT_NEWSLETTER_LIMIT } from '../../constants/readingActivity';
import { observeExposure } from '@/libs/posthog/exposure';
import type { ViewMonth } from '../../types/viewMonth';

interface FrequentNewslettersProps {
  viewMonth: ViewMonth;
}

const FrequentNewsletters = ({ viewMonth }: FrequentNewslettersProps) => {
  const { t } = useTranslation();
  const {
    data: dashboard,
    isLoading,
    isError,
  } = useQuery(
    monthlyReportQueries.getReadingDashboard({
      ...viewMonth,
      limit: FREQUENT_NEWSLETTER_LIMIT,
    }),
  );
  // 이미 받은 데이터가 있으면 다시 받기에 실패해도 그 데이터를 보여 준다.
  const isFailed = isError && !dashboard;
  const newsletters = dashboard?.frequentReadNewsletters ?? [];

  return (
    <ActivityBlock title={t('my.activity.frequent.title')}>
      <Container
        ref={
          dashboard
            ? observeExposure('reading_stat_viewed', {
                stat: 'frequent_newsletters',
                ...viewMonth,
                data_state: !newsletters.length ? 'empty' : 'ready',
              })
            : isFailed
              ? observeExposure('screen_state_viewed', {
                  ...viewMonth,
                  state: 'error',
                  stat: 'frequent_newsletters',
                })
              : undefined
        }
      >
        {isFailed && (
          <EmptyMessage>{t('my.activity.frequent.failed')}</EmptyMessage>
        )}
        {!isLoading && !isFailed && newsletters.length === 0 && (
          <EmptyMessage>{t('my.activity.frequent.empty')}</EmptyMessage>
        )}
        {newsletters.map(({ newsletterId, rank, name, readCount }) => (
          <NewsletterRow key={newsletterId}>
            <RankBadge>{rank}</RankBadge>
            <NewsletterName>{name}</NewsletterName>
            <ReadCount>
              {t('my.activity.frequent.count', { count: readCount })}
            </ReadCount>
          </NewsletterRow>
        ))}
      </Container>
    </ActivityBlock>
  );
};

export default FrequentNewsletters;

const Container = styled.ul`
  margin: 0;
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 16px;

  display: flex;
  gap: 16px;
  flex: 1;
  flex-direction: column;
  justify-content: center;

  list-style: none;
`;

const EmptyMessage = styled.li`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;

const NewsletterRow = styled.li`
  display: flex;
  gap: 12px;
  align-items: center;
`;

// 구버전 Android 앱(textZoom)에서도 숫자를 따라 커지도록 줄 높이(lh)를 기준으로 잡는다.
const RankBadge = styled.span`
  width: 24px;
  width: max(24px, calc(1lh + 8px));
  height: 24px;
  height: max(24px, calc(1lh + 8px));
  border-radius: 50%;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.dividers};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Bold};
`;

const NewsletterName = styled.span`
  overflow: hidden;
  min-width: 0;

  flex: 1;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const ReadCount = styled.strong`
  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Bold};
`;
