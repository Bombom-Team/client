import { theme } from '@bombom/shared';
import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { useCarouselContext } from './contexts/CarouselContext';
import type { SlideButtonPosition } from './Carousel.types';

interface CarouselNavButtonsProps {
  position?: SlideButtonPosition;
}

const CarouselNavButtons = ({
  position = 'middle',
}: CarouselNavButtonsProps) => {
  const { t } = useTranslation();
  const { goNext, goPrev, canGoPrev, canGoNext, startTransition } =
    useCarouselContext();

  const handleNext = () => {
    startTransition();
    goNext();
  };

  const handlePrev = () => {
    startTransition();
    goPrev();
  };

  return (
    <Container position={position}>
      <NavButton
        type="button"
        onClick={handlePrev}
        disabled={!canGoPrev}
        aria-label={t('components.carousel.prev')}
      >
        <ChevronIcon
          direction="left"
          width="100%"
          height="100%"
          color={
            canGoPrev ? theme.colors.primaryBomBom : theme.colors.disabledText
          }
        />
      </NavButton>

      <NavButton
        type="button"
        onClick={handleNext}
        disabled={!canGoNext}
        aria-label={t('components.carousel.next')}
      >
        <ChevronIcon
          direction="right"
          width="100%"
          height="100%"
          color={
            canGoNext ? theme.colors.primaryBomBom : theme.colors.disabledText
          }
        />
      </NavButton>
    </Container>
  );
};

export default CarouselNavButtons;

const Container = styled.div<{ position: SlideButtonPosition }>`
  position: ${({ position }) =>
    position === 'middle' ? 'absolute' : 'relative'};
  top: ${({ position }) => (position === 'middle' ? '50%' : 'auto')};
  left: 0;
  width: 100%;
  padding: 12px 8px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  pointer-events: none;

  transform: ${({ position }) =>
    position === 'middle' ? 'translateY(-50%)' : 'none'};
`;

const NavButton = styled.button`
  width: clamp(32px, 10%, 48px);
  border-radius: 50%;
  box-shadow: 0 2px 8px rgb(0 0 0 / 12%);

  display: flex;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.white};

  pointer-events: auto;
`;
