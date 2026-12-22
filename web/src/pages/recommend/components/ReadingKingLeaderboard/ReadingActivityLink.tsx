import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

const ReadingActivityLink = () => {
  const { t } = useTranslation();
  return (
    <Container
      to="/my/reading-activity"
      onClick={() => {
        trackPostHogEvent('ranking_reading_activity_clicked', {});
        trackEvent({
          category: 'ReadingActivity',
          action: '읽기 활동 진입',
          label: '둘러보기 랭킹',
        });
      }}
    >
      {t('recommend.leaderboard.activityLink')}
      <ChevronIcon direction="right" width={16} height={16} />
    </Container>
  );
};

export default ReadingActivityLink;

const Container = styled(Link)`
  min-height: 36px;
  padding: 0 12px 0 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 12px;

  display: flex;
  gap: 4px;
  align-items: center;
  align-self: center;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};

  text-decoration: none;

  &:hover {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;
