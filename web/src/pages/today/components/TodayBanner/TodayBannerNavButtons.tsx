import styled from '@emotion/styled';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCarouselContext } from '@/components/Carousel/contexts/CarouselContext';

// 띠 배너 양끝에 두는 작은 이전·다음 버튼. 배너 내용이 가운데에 모여 있어 양끝 빈 곳에 겹쳐 둔다.
const TodayBannerNavButtons = () => {
  const { t } = useTranslation();
  const { slideCount, goPrev, goNext, isTransitioning, startTransition } =
    useCarouselContext();

  if (slideCount < 2) return null;

  // 넘어가는 중에 또 누르면 이동이 겹치므로, 이동이 끝날 때까지 받지 않는다
  const handlePrev = () => {
    if (isTransitioning) return;
    startTransition();
    goPrev();
  };

  const handleNext = () => {
    if (isTransitioning) return;
    startTransition();
    goNext();
  };

  return (
    <>
      <NavButton
        type="button"
        side="left"
        onClick={handlePrev}
        aria-disabled={isTransitioning}
        aria-label={t('components.carousel.prev')}
      >
        <ChevronLeft size={16} strokeWidth={2.4} aria-hidden />
      </NavButton>
      <NavButton
        type="button"
        side="right"
        onClick={handleNext}
        aria-disabled={isTransitioning}
        aria-label={t('components.carousel.next')}
      >
        <ChevronRight size={16} strokeWidth={2.4} aria-hidden />
      </NavButton>
    </>
  );
};

export default TodayBannerNavButtons;

// 캐러셀 루트의 좌우 안쪽 여백(12px)이 배너의 양끝이라, 그 바로 안쪽 구석에 배경 없이 화살표만 둔다
const NavButton = styled.button<{ side: 'left' | 'right' }>`
  position: absolute;
  top: 50%;
  right: ${({ side }) => (side === 'right' ? '12px' : 'auto')};
  left: ${({ side }) => (side === 'left' ? '12px' : 'auto')};
  z-index: ${({ theme }) => theme.zIndex.content};
  width: 20px;
  height: 32px;

  display: flex;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textTertiary};

  cursor: pointer;
  transform: translateY(-50%);

  &:active {
    transform: translateY(-50%) scale(0.92);
  }
`;
