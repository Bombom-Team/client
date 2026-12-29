import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useLayoutEffect, useRef, useState } from 'react';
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
  const bannerAreaRef = useRef<HTMLDivElement>(null);
  // 포커스가 있는 배너. 배너 구성이 바뀌어 링크가 새로 그려져도 같은 배너로 포커스를 되돌린다.
  const focusedBannerIdRef = useRef<string | null>(null);
  const bomiQuery = useQuery(queries.myBomi());
  const catalogQuery = useQuery(queries.bomiItems());
  const bomi = bomiQuery.data;
  const catalogItems = catalogQuery.data;
  // 첫 조회가 끝나기 전만 기다린다. 데이터 없이 실패한 뒤 다시 조회하면 isPending이 다시 true가 되어 Skeleton이 다시 생기기 때문이다.
  const isBomiPending =
    (bomiQuery.isPending && !bomiQuery.isFetched) ||
    (catalogQuery.isPending && !catalogQuery.isFetched);

  const banners: TodayBannerItem[] = [];
  if (isRecapVisible === true) {
    banners.push({ id: 'recap', content: <RecapBanner /> });
  }
  // 봄이와 아이템 카탈로그를 모두 불러와야 꾸미기 화면이 열리므로, 다른 봄이 진입점(BomiCard)처럼 둘 다 있을 때만 넣는다
  if (bomi && catalogItems && catalogItems.length > 0) {
    banners.push({ id: 'bomi', content: <BomiBanner /> });
  }

  const bannerKey = banners.map(({ id }) => id).join();

  // 봄이 응답이 늦게 와 배너 하나에서 캐러셀로 바뀌면 포커스가 있던 링크가 지워진다.
  // 화면에 보이는(inert가 아닌) 같은 배너의 링크로 포커스를 옮겨, 키보드 사용자가 이어서 누를 수 있게 한다.
  useLayoutEffect(() => {
    const area = bannerAreaRef.current;
    const focusedBannerId = focusedBannerIdRef.current;
    if (!area || !focusedBannerId || area.contains(document.activeElement)) {
      return;
    }
    const target = Array.from(
      area.querySelectorAll<HTMLElement>(
        `[data-banner-id="${focusedBannerId}"]`,
      ),
    ).find((element) => !element.closest('[inert]'));
    target?.querySelector<HTMLElement>('a, button')?.focus();
  }, [bannerKey]);

  const handleBannerFocus = (event: FocusEvent<HTMLDivElement>) => {
    const banner = event.target.closest<HTMLElement>('[data-banner-id]');
    if (banner) focusedBannerIdRef.current = banner.dataset.bannerId ?? null;
    setIsFocused(true);
  };

  // 배너 안에서 포커스가 옮겨 가는 것(배너 → 넘김 버튼)은 벗어난 것으로 보지 않는다
  const handleBannerBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    focusedBannerIdRef.current = null;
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
        data-banner-id={banner.id}
        ref={observeExposure('banner_impression', exposure)}
        onClick={() => trackCardClick('banner_clicked', exposure)}
      >
        {banner.content}
      </BannerWrapper>
    );
  };

  // 배너 높이만큼 자리만 잡아 둔다. 높이와 모서리는 리캡·봄이 배너의 min-height, border-radius와 같다.
  const skeleton = (
    <Skeleton
      width="100%"
      height={device === 'mobile' ? '56px' : '64px'}
      borderRadius="16px"
    />
  );

  // 리캡 대상인지 알기 전에 그리면 봄이 배너가 먼저 보였다가 리캡이 앞에 끼어들므로 기다린다.
  // 봄이 조회는 기다리지 않는다. 리캡이 첫 배너라 봄이가 늦게 와도 뒤에 붙고, 봄이 조회가 멈춰도 리캡과 읽기 권유는 보인다.
  if (isRecapPending) return skeleton;

  return (
    <>
      {/* 리캡 대상이 아니면 기존처럼 읽기 권유 카드를 따로 보여 준다 */}
      {isRecapVisible === false && <ReadingInvitation />}
      {/* 띠 배너가 봄이 하나뿐일 자리는 봄이 조회를 기다리는 동안 비워 두지 않는다 */}
      {banners.length === 0 && isBomiPending && skeleton}
      {banners.length > 0 && (
        // 배너가 하나에서 둘로 바뀌어도 이 영역은 그대로 두어 마우스·포커스 상태를 이어 간다
        <BannerArea
          ref={bannerAreaRef}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={handleBannerFocus}
          onBlur={handleBannerBlur}
        >
          {/* loop 캐러셀은 배너가 하나여도 스와이프하면 같은 배너가 밀려 들어오므로, 하나일 때는 그냥 그린다 */}
          {banners.length === 1 && banners[0] && renderBanner(banners[0], 0)}
          {banners.length > 1 && (
            // 배너 구성이 바뀌면 처음 배너부터 다시 보여 준다
            <Carousel.Root
              key={bannerKey}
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
          )}
        </BannerArea>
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

const BannerArea = styled.div`
  width: 100%;
`;
