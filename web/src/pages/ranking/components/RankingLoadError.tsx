import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { useTrackedView } from '@/libs/posthog/useTrackedView';

interface RankingLoadErrorProps {
  onRetry: () => void;
}

const RankingLoadError = ({ onRetry }: RankingLoadErrorProps) => {
  const { t } = useTranslation();
  useTrackedView('screen_state_viewed', { state: 'error', section: 'ranking' });

  return (
    <Container role="alert">
      <Message>{t('ranking.status.loadFailed')}</Message>
      <Button variant="outlined" onClick={onRetry}>
        {t('ranking.status.retry')}
      </Button>
    </Container>
  );
};

export default RankingLoadError;

const Container = styled.div`
  padding: 48px 16px;

  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;
`;

const Message = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;
`;
