import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import BomiBanner from './BomiBanner';
import TodayBannerNavButtons from './TodayBannerNavButtons';
import { queries } from '@/apis/queries';
import { Carousel } from '@/components/Carousel/Carousel';
import ReadingInvitation from '@/components/ReadingInvitation/ReadingInvitation';
import RecapBanner from '@/components/RecapBanner/RecapBanner';
import Skeleton from '@/components/Skeleton/Skeleton';
import { useRecapVisibility } from '@/hooks/useRecapVisibility';
import { observeExposure, trackCardClick } from '@/libs/posthog/exposure';
import type { ProductProperties } from '@/libs/posthog/events';
import type { FocusEvent, ReactNode } from 'react';

// 배너가 둘 이상이면 이 간격으로 다음 배너로 넘긴다
const BANNER_ROTATION_DELAY_MS = 5000;

interface TodayBannerItem {
  id: NonNullable<ProductProperties['banner_id']>;
  content: ReactNode;
}

// 투데이 위쪽 띠 배너. 리캡과 봄이 꾸미기 안내를 번갈아 보여 준다.
const TodayBanner = () => {
  const device = useDevice();
  const { visible: isRecapVisible, isPending: isRecapPending } =
    useRecapVisibility();
  // 배너를 가리키거나 키보드로 고른 동안에는 넘기지 않는다. 넘기면 고른 배너가 inert가 되어 포커스를 잃는다.
  // 마우스와 포커스를 따로 두어, 한쪽이 빠져도 다른 쪽이 배너에 있으면 계속 멈춘다.
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isAutoPlayPaused = isHovered || isFocused;
  const { data: bomi, isPending: isBomiPending } = useQuery(queries.myBomi());

  const banners: TodayBannerItem[] = [];
  if (isRecapVisible === true) {
    banners.push({ id: 'recap', content: <RecapBanner /> });
  }
  // 봄이가 있는 회원에게만 꾸미기 안내를 보여 준다
  if (bomi) {
    banners.push({ id: 'bomi', content: <BomiBanner /> });
  }

  // 배너 안에서 포커스가 옮겨 가는 것(배너 → 넘김 버튼)은 벗어난 것으로 보지 않는다
  const handleCarouselBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setIsFocused(false);
  };

  const renderBanner = (banner: TodayBannerItem, index: number) => {
    const exposure = {
      section: 'today',
      banner_id: banner.id,
      position: index + 1,
    } as const;

    return (
      <BannerWrapper
        ref={observeExposure('banner_impression', exposure)}
        onClick={() => trackCardClick('banner_clicked', exposure)}
      >
        {banner.content}
      </BannerWrapper>
    );
  };

  // 배너 구성을 정하는 조회가 끝나기 전에 그리면 먼저 그린 배너에 다른 배너가 끼어들며 바뀌므로, 배너 높이만큼 자리만 잡아 둔다
  // 높이와 모서리는 리캡·봄이 배너의 min-height, border-radius와 같다
  if (isRecapPending || isBomiPending) {
    return (
      <Skeleton
        width="100%"
        height={device === 'mobile' ? '56px' : '64px'}
        borderRadius="16px"
      />
    );
  }

  return (
    <>
      {/* 리캡 대상이 아니면 기존처럼 읽기 권유 카드를 따로 보여 준다 */}
      {isRecapVisible === false && <ReadingInvitation />}
      {/* loop 캐러셀은 배너가 하나여도 스와이프하면 같은 배너가 밀려 들어오므로, 하나일 때는 그냥 그린다 */}
      {banners.length === 1 && banners[0] && renderBanner(banners[0], 0)}
      {banners.length > 1 && (
        // 배너 구성이 바뀌면 처음 배너부터 다시 보여 준다
        <CarouselArea
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsFocused(true)}
          onBlur={handleCarouselBlur}
        >
          <Carousel.Root
            key={banners.map(({ id }) => id).join()}
            loop
            autoPlay={
              isAutoPlayPaused ? false : { delay: BANNER_ROTATION_DELAY_MS }
            }
          >
            <Carousel.Slides>
              {banners.map((banner, index) => (
                <Carousel.Slide key={banner.id}>
                  {renderBanner(banner, index)}
                </Carousel.Slide>
              ))}
            </Carousel.Slides>
            <TodayBannerNavButtons />
          </Carousel.Root>
        </CarouselArea>
      )}
    </>
  );
};

export default TodayBanner;

// 배너마다 내용 길이가 달라도 가장 높은 배너에 맞춰 같은 높이로 보이게 늘린다
// 캐러셀 루트가 overflow: hidden이라 배너 바깥에 그려지는 포커스 테두리는 안쪽으로 당긴다
const BannerWrapper = styled.div`
  height: 100%;
  display: flex;

  > * {
    flex: 1;
  }

  > *:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: -2px;
  }
`;

const CarouselArea = styled.div`
  width: 100%;
`;
