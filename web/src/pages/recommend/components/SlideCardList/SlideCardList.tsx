import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import BannerNavigation from './BannerNavigation';
import LandingIntroBanner from '../LandingIntroBanner/LandingIntroBanner';
import LiteracyQuizBanner from '../LiteracyQuizBanner/LiteracyQuizBanner';
import BlogOpenBanner from '../PromotionBanner/BlogOpenBanner';
import { Carousel } from '@/components/Carousel/Carousel';
import CarouselNavButtons from '@/components/Carousel/CarouselNavButtons';
import { useIsLiteracyQuizAvailable } from '@/hooks/useIsLiteracyQuizAvailable';
import { observeExposure, trackCardClick } from '@/libs/posthog/exposure';
import type { Device } from '@bombom/shared/ui-web';

const SlideCardList = () => {
  const device = useDevice();
  const isLiteracyQuizAvailable = useIsLiteracyQuizAvailable();

  return (
    <>
      <Carousel.Root loop autoPlay>
        <Carousel.Slides>
          {isLiteracyQuizAvailable && (
            <Carousel.Slide>
              <BannerWrapper
                ref={observeExposure('banner_impression', {
                  section: 'banner',
                  position: 1,
                })}
                onClick={() =>
                  trackCardClick('banner_clicked', {
                    section: 'banner',
                    position: 1,
                  })
                }
                device={device}
              >
                <LiteracyQuizBanner />
              </BannerWrapper>
            </Carousel.Slide>
          )}
          <Carousel.Slide>
            <BannerWrapper
              ref={observeExposure('banner_impression', {
                section: 'banner',
                position: 2,
              })}
              onClick={() =>
                trackCardClick('banner_clicked', {
                  section: 'banner',
                  position: 2,
                })
              }
              device={device}
            >
              <BlogOpenBanner />
            </BannerWrapper>
          </Carousel.Slide>
          <Carousel.Slide>
            <BannerWrapper
              ref={observeExposure('banner_impression', {
                section: 'banner',
                position: 3,
              })}
              onClick={() =>
                trackCardClick('banner_clicked', {
                  section: 'banner',
                  position: 3,
                })
              }
              device={device}
            >
              <LandingIntroBanner />
            </BannerWrapper>
          </Carousel.Slide>
        </Carousel.Slides>
        {device === 'pc' ? <CarouselNavButtons /> : <BannerNavigation />}
      </Carousel.Root>
    </>
  );
};

export default SlideCardList;

const BannerWrapper = styled.div<{ device: Device }>`
  position: relative;
  width: 100%;
  max-height: ${({ device }) => (device === 'mobile' ? '260px' : 'none')};

  aspect-ratio: ${({ device }) => (device === 'mobile' ? '3 / 2' : '3 / 1')};
  container-type: inline-size;

  > * {
    position: absolute;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;

    inset: 0;
  }
`;
