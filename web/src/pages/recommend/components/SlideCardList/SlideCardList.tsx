import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import BannerNavigation from './BannerNavigation';
import LandingIntroBanner from '../LandingIntroBanner/LandingIntroBanner';
import LiteracyQuizBanner from '../LiteracyQuizBanner/LiteracyQuizBanner';
import BlogOpenBanner from '../PromotionBanner/BlogOpenBanner';
import BomiMainBanner from '../PromotionBanner/BomiMainBanner';
import RecapMainBanner from '../PromotionBanner/RecapMainBanner';
import { Carousel } from '@/components/Carousel/Carousel';
import CarouselNavButtons from '@/components/Carousel/CarouselNavButtons';
import Skeleton from '@/components/Skeleton/Skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { useIsLiteracyQuizAvailable } from '@/hooks/useIsLiteracyQuizAvailable';
import { useRecapVisibility } from '@/hooks/useRecapVisibility';
import { observeExposure, trackCardClick } from '@/libs/posthog/exposure';
import type { ProductProperties } from '@/libs/posthog/events';
import type { Device } from '@bombom/shared/ui-web';
import type { ReactNode } from 'react';

const SlideCardList = () => {
  const device = useDevice();
  const isLiteracyQuizAvailable = useIsLiteracyQuizAvailable();
  const { userProfile } = useAuth();

  const { visible: recapVisible, isPending: isRecapPending } =
    useRecapVisibility();
  const banners: {
    id: NonNullable<ProductProperties['banner_id']>;
    content: ReactNode;
  }[] = [];
  if (recapVisible !== undefined) {
    banners.push({
      id: recapVisible ? 'recap' : 'reading_invitation',
      content: <RecapMainBanner eligible={recapVisible} />,
    });
  }
  // 봄이 꾸미기는 로그인한 회원만 쓸 수 있어 프로필이 있을 때 리캡 바로 다음에 둔다. 리캡 배너가 없으면 맨 앞이다.
  if (userProfile) banners.push({ id: 'bomi', content: <BomiMainBanner /> });
  if (isLiteracyQuizAvailable)
    banners.push({ id: 'quiz', content: <LiteracyQuizBanner /> });
  banners.push(
    { id: 'blog', content: <BlogOpenBanner /> },
    { id: 'intro', content: <LandingIntroBanner /> },
  );

  // 리캡 대상인지 확인하는 동안 배너를 그리면 다른 배너가 먼저 보였다가 리캡으로 바뀌므로, 같은 크기의 자리만 잡아 둔다
  if (isRecapPending) {
    return (
      <BannerWrapper device={device}>
        <Skeleton borderRadius="24px" />
      </BannerWrapper>
    );
  }

  return (
    // 첫 배너나 봄이 배너 유무가 바뀌면 처음 배너부터 다시 보여 준다.
    // 리캡 기간이 끝나면 프로필을 기다리지 않고 그리므로, 넘겨 보던 중에 봄이가 끼어들어도 보던 자리에 다른 배너가 들어오지 않게 한다.
    <Carousel.Root
      key={`${banners[0]?.id}-${userProfile ? 'bomi' : ''}`}
      loop
      autoPlay
    >
      <Carousel.Slides>
        {banners.map((banner, index) => {
          const exposure = {
            section: 'banner',
            banner_id: banner.id,
            position: index + 1,
          } as const;
          return (
            <Carousel.Slide key={banner.id}>
              <BannerWrapper
                ref={observeExposure('banner_impression', exposure)}
                onClick={() => trackCardClick('banner_clicked', exposure)}
                device={device}
              >
                {banner.content}
              </BannerWrapper>
            </Carousel.Slide>
          );
        })}
      </Carousel.Slides>
      {device === 'pc' ? <CarouselNavButtons /> : <BannerNavigation />}
    </Carousel.Root>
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
