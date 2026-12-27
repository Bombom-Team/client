import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { ReactNode } from 'react';

interface MobileDetailHeaderProps {
  left?: ReactNode;
  right?: ReactNode;
  // 뒤로가기 옆에 보여줄 화면 제목. 본문 첫 줄에 제목을 두지 않는 화면만 쓴다.
  title?: string;
}

const MobileDetailHeader = ({
  left,
  right,
  title,
}: MobileDetailHeaderProps) => {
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
      <LeftGroup>
        {left ?? (
          <BackButton
            type="button"
            onClick={handleBackClick}
            aria-label={t('header.back')}
          >
            <ChevronIcon width={32} height={32} direction="left" />
          </BackButton>
        )}
        {title && <Title>{title}</Title>}
      </LeftGroup>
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

const LeftGroup = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px;
  align-items: center;
`;

const Title = styled.h1`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
  white-space: nowrap;

  text-overflow: ellipsis;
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
