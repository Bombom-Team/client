import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { RotateCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { scaleRemLikeText } from '@/libs/webview/appFontScale';

interface StorageUsageErrorProps {
  isRetrying: boolean;
  onRetry: () => void;
}

const StorageUsageError = ({ isRetrying, onRetry }: StorageUsageErrorProps) => {
  const { t } = useTranslation();

  return (
    <Container>
      <Message>{t('storage.usage.loadFailed')}</Message>
      <RetryButton
        type="button"
        aria-label={t('storage.usage.retryLabel')}
        disabled={isRetrying}
        isRetrying={isRetrying}
        onClick={onRetry}
      >
        <RotateCw aria-hidden />
      </RetryButton>
    </Container>
  );
};

export default StorageUsageError;

const rotate = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const Container = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textTertiary};
`;

const Message = styled.span`
  font: ${({ theme }) => theme.fonts.t4Regular};
  white-space: nowrap;
`;

const RetryButton = styled.button<{ isRetrying: boolean }>`
  position: relative;
  padding: 4px;

  display: flex;
  flex-shrink: 0;
  align-items: center;

  color: inherit;

  /* 아이콘은 작게 두고 누르는 영역만 넓힌다 */
  &::before {
    position: absolute;

    content: '';
    inset: -12px;
  }

  svg {
    width: ${scaleRemLikeText(0.875)};
    height: ${scaleRemLikeText(0.875)};

    animation: ${({ isRetrying }) => (isRetrying ? rotate : 'none')} 1s linear
      infinite;

    @media (prefers-reduced-motion: reduce) {
      animation: none;
    }
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 2px;
  }
`;
