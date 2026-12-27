import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { LOOP_START_SLIDE_INDEX } from './Carousel.constants';
import { useCarouselContext } from './contexts/CarouselContext';

// 회색 알약 안에 이전·다음 버튼과 몇 번째 쪽인지 알려 주는 점을 함께 둔 이동 막대
const CarouselPager = () => {
  const { t } = useTranslation();
  const {
    slideIndex,
    slideCount,
    loop,
    goNext,
    goPrev,
    canGoPrev,
    canGoNext,
    startTransition,
  } = useCarouselContext();
  const currentIndex = loop ? slideIndex - LOOP_START_SLIDE_INDEX : slideIndex;

  const handlePrev = () => {
    startTransition();
    goPrev();
  };

  const handleNext = () => {
    startTransition();
    goNext();
  };

  if (slideCount < 2) return null;

  return (
    <Container>
      <PageButton
        type="button"
        onClick={handlePrev}
        disabled={!canGoPrev}
        aria-label={t('components.carousel.prev')}
      >
        <ChevronIcon direction="left" width={20} height={20} />
      </PageButton>
      <Dots
        role="img"
        aria-label={t('components.carousel.slidePosition', {
          total: slideCount,
          current: currentIndex + 1,
        })}
      >
        {Array.from({ length: slideCount }, (_, index) => (
          <Dot key={index} isCurrent={index === currentIndex} />
        ))}
      </Dots>
      <PageButton
        type="button"
        onClick={handleNext}
        disabled={!canGoNext}
        aria-label={t('components.carousel.next')}
      >
        <ChevronIcon direction="right" width={20} height={20} />
      </PageButton>
    </Container>
  );
};

export default CarouselPager;

const Container = styled.div`
  margin: 16px -12px 0;
  padding: 4px;
  border-radius: 24px;

  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;

  background: ${({ theme }) => theme.colors.backgroundHover};
`;

const PageButton = styled.button`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  box-shadow: 0 1px 3px rgb(0 0 0 / 10%);

  display: flex;
  align-items: center;
  justify-content: center;

  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};

  cursor: pointer;
  transition: transform 0.15s ease;

  &:active {
    transform: scale(0.94);
  }

  &:disabled {
    box-shadow: none;

    background: transparent;
    color: ${({ theme }) => theme.colors.stroke};

    cursor: default;
    transform: none;
  }
`;

const Dots = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const Dot = styled.span<{ isCurrent: boolean }>`
  width: ${({ isCurrent }) => (isCurrent ? '20px' : '8px')};
  height: 8px;
  border-radius: 4px;

  background: ${({ isCurrent, theme }) =>
    isCurrent ? theme.colors.primaryBomBom : theme.colors.stroke};

  transition:
    width 0.2s ease,
    background-color 0.2s ease;
`;
