import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { useIsScrolledPast } from '../hooks/useIsScrolledPast';

const VISIBLE_SCROLL_OFFSET = 260;

const ScrollToTopButton = () => {
  const { t } = useTranslation();
  const isPC = useDevice() === 'pc';
  const isVisible = useIsScrolledPast(VISIBLE_SCROLL_OFFSET);

  const handleClick = () => {
    const shouldReduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <Container isPC={isPC}>
      <FloatingButton
        type="button"
        isPC={isPC}
        isVisible={isVisible}
        onClick={handleClick}
      >
        {t('ranking.scrollToTop')}
        <ArrowIcon viewBox="0 0 24 24" aria-hidden>
          <path d="M12 19V5m-6 6 6-6 6 6" />
        </ArrowIcon>
      </FloatingButton>
    </Container>
  );
};

export default ScrollToTopButton;

/* 휴대폰·태블릿은 화면을 끝까지 내렸을 때 떠 있는 버튼이 목록의 마지막 줄을 가리지 않도록 버튼 높이만큼 비워 둔다. */
const Container = styled.div<{ isPC: boolean }>`
  height: ${({ isPC }) => (isPC ? '0' : '40px')};
`;

const FloatingButton = styled.button<{ isPC: boolean; isVisible: boolean }>`
  visibility: ${({ isVisible }) => (isVisible ? 'visible' : 'hidden')};
  position: fixed;
  bottom: ${({ isPC, theme }) =>
    isPC
      ? '48px'
      : `calc(${theme.heights.bottomNav} + ${theme.safeArea.bottom} + 12px)`};
  left: 50%;
  z-index: ${({ theme }) => theme.zIndex.panel};
  min-height: 40px;
  padding: 0 16px;
  border-radius: 20px;

  display: flex;
  gap: 4px;
  align-items: center;

  background: ${({ theme }) => `${theme.colors.textPrimary}E6`};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t4Bold};
  white-space: nowrap;

  cursor: pointer;
  opacity: ${({ isVisible }) => (isVisible ? 1 : 0)};
  transform: translate(-50%, ${({ isVisible }) => (isVisible ? '0' : '12px')});
  transition:
    opacity 0.2s ease,
    transform 0.2s ease,
    visibility 0.2s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const ArrowIcon = styled.svg`
  width: 16px;
  height: 16px;

  fill: none;
  stroke: currentcolor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2.4;
`;
