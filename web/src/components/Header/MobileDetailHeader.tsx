import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { ReactNode } from 'react';

interface MobileDetailHeaderProps {
  title?: string;
  left?: ReactNode;
  right?: ReactNode;
}

const MobileDetailHeader = ({
  title,
  left,
  right,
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
      {right}
    </Container>
  );
};

export default MobileDetailHeader;

const Container = styled.header`
  position: fixed;
  top: 0;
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

// 양옆 버튼 폭과 관계없이 화면 가운데에 둔다. 위쪽 safe area를 뺀 헤더 줄 안에서 세로 가운데를 맞춘다.
const Title = styled.h1`
  overflow: hidden;
  position: absolute;
  bottom: 0;
  left: 50%;
  height: ${({ theme }) => theme.heights.headerMobile};
  max-width: 60%;

  display: flex;
  align-items: center;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6SemiBold};
  white-space: nowrap;

  text-overflow: ellipsis;

  transform: translateX(-50%);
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
