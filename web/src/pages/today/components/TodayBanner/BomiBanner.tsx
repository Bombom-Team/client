import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import BomiAvatar from '@/components/BomiAvatar/BomiAvatar';
import { BOMI_SLOT_KEYS } from '@/pages/bomi/constants/bomiOptions';
import type { BomiItem, BomiLook, BomiWornSlot } from '@/apis/bomi/bomi.api';

// 봄이 전신 캔버스의 가로:세로 비율(BomiAvatar의 300×410)
const BOMI_ASPECT_RATIO = 300 / 410;
// 내 봄이 양옆에 다른 차림으로 겹쳐 둘 봄이 수
const SIDE_BOMI_COUNT = 2;

// 모든 회원이 가진 기본 아이템만으로 내 봄이와 다른 차림을 만든다.
// 부위마다 내 아이템을 뺀 기본 아이템 중 sideIndex번째를 고르고, 고를 아이템이 없으면 그 부위는 그대로 둔다.
const createOtherLook = (
  look: BomiLook,
  catalogItems: BomiItem[],
  sideIndex: number,
): BomiLook => {
  const items = { ...look.items };

  (Object.keys(BOMI_SLOT_KEYS) as BomiWornSlot[]).forEach((slot) => {
    const key = BOMI_SLOT_KEYS[slot];
    const otherItems = catalogItems.filter(
      (item) => item.slot === slot && item.isBasic && item.id !== items[key],
    );
    if (otherItems.length === 0) return;

    const pickedItem = otherItems[sideIndex % otherItems.length];
    if (pickedItem) items[key] = pickedItem.id;
  });

  return { pose: look.pose, items };
};

interface BomiBannerProps {
  bomi: BomiLook;
}

// 봄이를 꾸밀 수 있다는 것을 알리고 꾸미기 화면으로 바로 보내는 띠 배너.
// 옷을 갈아입힐 수 있다는 것이 보이도록 내 봄이 양옆에 다른 차림의 봄이를 겹쳐, 아래에서 올라오듯 보여 준다.
const BomiBanner = ({ bomi }: BomiBannerProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const { data: catalogItems = [] } = useQuery(queries.bomiItems());
  // 리캡 배너처럼 휴대폰(mobile)에서만 작게 그린다
  const isPhone = device === 'mobile';
  const frontSize = isPhone ? 72 : 96;
  const sideSize = isPhone ? 60 : 80;
  const frontWidth = Math.round(frontSize * BOMI_ASPECT_RATIO);
  const sideWidth = Math.round(sideSize * BOMI_ASPECT_RATIO);
  // 옆 봄이는 앞 봄이 뒤로 절반쯤 숨는다
  const sideVisibleWidth = sideWidth - Math.round(sideWidth / 2);
  const sideTop = isPhone ? 12 : 16;

  const [leftLook, rightLook] = Array.from(
    { length: SIDE_BOMI_COUNT },
    (_, sideIndex) => createOtherLook(bomi, catalogItems, sideIndex),
  );

  return (
    <Container to="/my/bomi" isPhone={isPhone}>
      <Sparkle size={isPhone ? 14 : 16} aria-hidden />

      <Content isPhone={isPhone}>
        <BomiGroup aria-hidden width={frontWidth + sideVisibleWidth * 2}>
          {leftLook && (
            <BomiPosition left={0} top={sideTop} isFront={false}>
              <BomiAvatar {...leftLook} size={sideSize} />
            </BomiPosition>
          )}
          {rightLook && (
            <BomiPosition
              left={sideVisibleWidth * 2 + frontWidth - sideWidth}
              top={sideTop}
              isFront={false}
            >
              <BomiAvatar {...rightLook} size={sideSize} />
            </BomiPosition>
          )}
          <BomiPosition left={sideVisibleWidth} top={4} isFront>
            <BomiAvatar pose={bomi.pose} items={bomi.items} size={frontSize} />
          </BomiPosition>
        </BomiGroup>
        <TextWrapper>
          <Title isPhone={isPhone}>{t('bomi.bannerTitle')}</Title>
          {/* 휴대폰에서는 양끝 넘김 버튼과 겹쳐 화살표를 뺀다. 배너 전체가 링크라 눌러서 이동할 수 있다. */}
          {!isPhone && <Action aria-hidden="true">→</Action>}
        </TextWrapper>
      </Content>
    </Container>
  );
};

export default BomiBanner;

// 리캡 배너와 번갈아 보이므로 높이·글꼴을 리캡 배너(RecapBanner)와 맞춘다
const Container = styled(Link)<{ isPhone: boolean }>`
  overflow: hidden;
  position: relative;
  width: 100%;
  min-height: ${({ isPhone }) => (isPhone ? '56px' : '64px')};
  border-radius: 16px;
  box-shadow: ${({ theme }) => `inset 0 0 0 1px ${theme.colors.primaryBomBom}26`};

  display: flex;

  background:
    radial-gradient(
      circle at 8% 30%,
      ${({ theme }) => `${theme.colors.primaryBomBom}1F`} 0 6px,
      transparent 7px
    ),
    radial-gradient(
      circle at 93% 75%,
      ${({ theme }) => `${theme.colors.primaryBomBom}1A`} 0 10px,
      transparent 11px
    ),
    linear-gradient(
      110deg,
      ${({ theme }) => theme.colors.primaryInfo} 0%,
      ${({ theme }) => theme.colors.white} 55%,
      ${({ theme }) => theme.colors.primaryInfo} 100%
    );
  color: ${({ theme }) => theme.colors.textPrimary};

  word-break: keep-all;
`;

// 봄이들은 왼쪽 끝(넘김 화살표 바로 안쪽)에 붙이고, 문구는 남은 자리의 가운데에 둔다
const Content = styled.div<{ isPhone: boolean }>`
  padding: ${({ isPhone }) => (isPhone ? '0 32px' : '0 40px 0 36px')};

  display: flex;
  gap: ${({ isPhone }) => (isPhone ? '8px' : '12px')};
  flex: 1;
  align-items: center;
`;

const TextWrapper = styled.div`
  display: flex;
  gap: 12px;
  flex: 1;
  align-items: center;
  justify-content: center;
`;

// 봄이들을 배너 위쪽에 맞춰 두고 아래는 배너 밖으로 넘쳐 잘리게 해, 상반신만 보이게 한다
const BomiGroup = styled.div<{ width: number }>`
  position: relative;
  width: ${({ width }) => width}px;

  flex-shrink: 0;
  align-self: stretch;
`;

const BomiPosition = styled.div<{
  left: number;
  top: number;
  isFront: boolean;
}>`
  position: absolute;
  top: ${({ top }) => top}px;
  left: ${({ left }) => left}px;
  z-index: ${({ isFront, theme }) =>
    isFront ? theme.zIndex.content : theme.zIndex.base};
`;

const Title = styled.span<{ isPhone: boolean }>`
  font: ${({ theme, isPhone }) =>
    isPhone ? theme.fonts.t6Bold : theme.fonts.t7Bold};
`;

const Action = styled.span`
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const Sparkle = styled(Sparkles)`
  position: absolute;
  bottom: 8px;
  left: 14%;

  color: ${({ theme }) => theme.colors.primaryBomBom};

  opacity: 0.5;
`;
