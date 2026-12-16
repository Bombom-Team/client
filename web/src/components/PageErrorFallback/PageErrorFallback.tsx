import { Button, Text } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { useChunkLoadErrorReload } from './hooks/useChunkLoadErrorReload';
import { useTrackedView } from '@/libs/posthog/useTrackedView';

interface PageErrorFallbackProps {
  error: unknown;
}

const PageErrorFallback = ({ error }: PageErrorFallbackProps) => {
  const { t } = useTranslation();
  const isReloading = useChunkLoadErrorReload(error);

  useTrackedView('screen_state_viewed', { state: 'error' }, !isReloading);

  const handleRefresh = () => {
    window.location.reload();
  };

  if (isReloading) return <Container />;

  return (
    <Container role="alert">
      <Text as="h1" font="t11Bold" color="textPrimary">
        {t('components.pageError.title')}
      </Text>
      <Text as="p" font="t6Regular" color="textSecondary">
        {t('components.pageError.description')}
        <br />
        {t('components.pageError.retryHint')}
      </Text>
      <Button onClick={handleRefresh}>
        {t('components.pageError.refresh')}
      </Button>
    </Container>
  );
};

export default PageErrorFallback;

const Container = styled.div`
  width: 100%;
  min-height: 100dvh;
  padding: 24px;

  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  text-align: center;
`;
