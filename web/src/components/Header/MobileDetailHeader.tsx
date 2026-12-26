import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { ReactNode } from 'react';

interface MobileDetailHeaderProps {
  left?: ReactNode;
  right?: ReactNode;
}

const MobileDetailHeader = ({ left, right }: MobileDetailHeaderProps) => {
  const { t } = useTranslation();
  const router = useRouter();

  const handleBackClick = () => {
    trackPostHogEvent('navigation_clicked', {
      location: 'header',
      trigger: 'back',
    });
    router.history.back();
  };

  return (
    <Container>
      {left ?? (
        <BackButton
          type="button"
          onClick={handleBackClick}
          aria-label={t('header.back')}
        >
          <ChevronIcon width={32} height={32} direction="left" />
        </BackButton>
      )}
      {right}
    </Container>
  );
};

export default MobileDetailHeader;

const Container = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  z-index: ${({ theme }) => theme.zIndex.header};
  width: 100%;
  height: calc(
    ${({ theme }) => `${theme.heights.headerMobile} + ${theme.safeArea.top}`}
  );
  padding: calc(4px + ${({ theme }) => theme.safeArea.top}) 8px;
  box-shadow:
    0 8px 12px -6px rgb(0 0 0 / 10%),
    0 3px 5px -4px rgb(0 0 0 / 10%);

  display: flex;
  align-items: center;
  justify-content: space-between;

  background: ${({ theme }) => theme.colors.white};
`;

const BackButton = styled.button`
  padding: 4px;

  display: flex;
  align-items: center;

  color: ${({ theme }) => theme.colors.textPrimary};

  & > svg {
    transition: transform 0.2s ease;
  }

  &:hover > svg {
    transform: scale(1.1);
  }
`;
