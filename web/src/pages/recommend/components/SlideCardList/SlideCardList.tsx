import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import BannerNavigation from './BannerNavigation';
import LandingIntroBanner from '../LandingIntroBanner/LandingIntroBanner';
import LiteracyQuizBanner from '../LiteracyQuizBanner/LiteracyQuizBanner';
import BlogOpenBanner from '../PromotionBanner/BlogOpenBanner';
import BomiMainBanner from '../PromotionBanner/BomiMainBanner';
import RecapMainBanner from '../PromotionBanner/RecapMainBanner';
import { queries } from '@/apis/queries';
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
  const { userProfile, isProfilePending } = useAuth();
  // 봄이와 아이템 카탈로그를 모두 불러와야 꾸미기 화면이 열리므로, 다른 봄이 진입점(BomiCard)처럼 둘 다 있을 때만 봄이 배너를 넣는다
  const isLoggedIn = !!userProfile;
  const bomiQuery = useQuery({ ...queries.myBomi(), enabled: isLoggedIn });
  const catalogQuery = useQuery({
    ...queries.bomiItems(),
    enabled: isLoggedIn,
  });
  const bomi = bomiQuery.data;
  const catalogItems = catalogQuery.data;
  const canShowBomi = !!bomi && !!catalogItems && catalogItems.length > 0;
  // 로그인 전에는 두 조회가 꺼져 있어 isPending이 계속 true이므로 로그인했을 때만 본다.
  // 첫 조회가 끝나기 전만 기다린다. 데이터 없이 실패한 뒤 탭 복귀 등으로 다시 조회하면 isPending이 다시 true가 되어, 보던 배너가 가려지기 때문이다.
  const isBomiPending =
    isLoggedIn &&
    ((bomiQuery.isPending && !bomiQuery.isFetched) ||
      (catalogQuery.isPending && !catalogQuery.isFetched));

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
  // 봄이 배너는 리캡 바로 다음에 둔다. 리캡 배너가 없으면 맨 앞이다.
  if (canShowBomi) banners.push({ id: 'bomi', content: <BomiMainBanner /> });
  if (isLiteracyQuizAvailable)
    banners.push({ id: 'quiz', content: <LiteracyQuizBanner /> });
  banners.push(
    { id: 'blog', content: <BlogOpenBanner /> },
    { id: 'intro', content: <LandingIntroBanner /> },
  );

  // 배너 구성을 정하는 조회(리캡 대상, 로그인, 봄이)가 끝나기 전에 그리면 다른 배너가 먼저 보였다가 리캡·봄이 배너가 끼어드므로, 같은 크기의 자리만 잡아 둔다.
  // 리캡 기간이 끝나면 isRecapPending이 프로필을 기다리지 않아 프로필 대기를 따로 본다. 오프라인으로 멈춘 조회도 리캡과 같이 기다린다.
  if (isRecapPending || isProfilePending || isBomiPending) {
    return (
      <BannerWrapper device={device}>
        <Skeleton borderRadius="24px" />
      </BannerWrapper>
    );
  }

  return (
    // 배너 구성이 바뀌면 처음 배너부터 다시 보여 준다. 실패한 봄이 조회가 나중에 성공해 끼어들어도 보던 자리에 다른 배너가 들어오지 않는다.
    <Carousel.Root key={banners.map(({ id }) => id).join()} loop autoPlay>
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

  aspect-ratio: ${({ device }) =>
    device === 'mobile' ? '3 / 2' : device === 'tablet' ? '3 / 1' : '13 / 5'};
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
