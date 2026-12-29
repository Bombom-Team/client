import { Modal, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Sparkles, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import RankerBomi from './RankerBomi';
import { getDefaultBomiLook } from '../utils/defaultBomiLook';
import { queries } from '@/apis/queries';
import type { RankerBomiTarget } from '../types/rankerBomi';
import type { BomiItem } from '@/apis/bomi/bomi.api';
import type { Ref } from 'react';

// 공용 Modal 본문 여백(Modal.tsx의 contentWrapperStyles). 무대를 모달 위쪽·양옆 끝까지 채우려고 그만큼 당긴다.
// 경계도 공용 Modal과 같은 @media (width >= 769px)를 쓴다. useDevice와 경계가 소수 폭에서 어긋나지 않게 하기 위함이다.
// 공용 Modal의 여백이 바뀌면 함께 바꾼다.
const MODAL_PADDING = {
  sheet: { top: 24, side: 12 },
  wideSheet: { top: 32, side: 32 },
  center: { top: 36, side: 52 },
};
// 닫기 버튼을 둘 모달 위·오른쪽 끝에서의 거리
const CLOSE_BUTTON_INSET = 12;
const CLOSE_BUTTON_SIZE = 36;

interface RankerBomiModalProps {
  ranker: RankerBomiTarget | null;
  modalRef: Ref<HTMLDivElement | null>;
  isOpen: boolean;
  closeModal: () => void;
}

// 랭킹에서 회원의 봄이를 눌렀을 때 그 회원이 꾸민 봄이 전신과 입은 아이템을 크게 보여 준다
const RankerBomiModal = ({
  ranker,
  modalRef,
  isOpen,
  closeModal,
}: RankerBomiModalProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';
  const { data: catalogItems = [] } = useQuery(queries.bomiItems());

  const look = ranker
    ? (ranker.bomi ?? getDefaultBomiLook(catalogItems))
    : null;
  const wornItems = look
    ? Object.values(look.items)
        .map((itemId) => catalogItems.find(({ id }) => id === itemId))
        .filter((item): item is BomiItem => item !== undefined)
    : [];

  return (
    <Modal
      trackingName="ranker_bomi"
      modalRef={modalRef}
      isOpen={isOpen && ranker !== null}
      closeModal={closeModal}
      position={isPC ? 'center' : 'bottom'}
      showCloseButton={false}
      aria-labelledby="ranker-bomi-title"
    >
      {ranker && (
        <Container isPC={isPC}>
          {/* 공용 닫기 버튼 대신 무대 위에 작은 둥근 버튼을 둔다. 내용이 길어 스크롤해도 보이도록 위에 붙인다. */}
          <CloseButton
            type="button"
            aria-label={t('ranking.bomi.close')}
            onClick={closeModal}
            isPC={isPC}
            data-dialog-close
          >
            <X size={18} strokeWidth={2.4} aria-hidden />
          </CloseButton>
          <Stage isPC={isPC}>
            <Sparkle size={16} side="left" aria-hidden />
            <Sparkle size={12} side="right" aria-hidden />
            <Floor aria-hidden />
            <BomiStand>
              <RankerBomi
                bomi={ranker.bomi}
                size={isPC ? 300 : 260}
                isBlinking
              />
            </BomiStand>
          </Stage>

          <Info>
            <Nickname
              id="ranker-bomi-title"
              aria-label={t('ranking.bomi.title', {
                nickname: ranker.nickname,
              })}
            >
              {ranker.nickname}
            </Nickname>
            <Caption>{ranker.caption}</Caption>
          </Info>

          {wornItems.length > 0 && (
            // 봄이 그림(BomiAvatar)이 입은 아이템 이름을 이미 읽어 주므로 화면에만 보여 준다
            <ItemList aria-hidden>
              {wornItems.map((item) => (
                <ItemChip key={item.id}>{item.name}</ItemChip>
              ))}
            </ItemList>
          )}
        </Container>
      )}
    </Modal>
  );
};

export default RankerBomiModal;

const Container = styled.div<{ isPC: boolean }>`
  width: ${({ isPC }) => (isPC ? '360px' : '100%')};
  max-width: 100%;
  padding: ${({ isPC, theme }) =>
    isPC ? '0 0 4px' : `0 0 calc(16px + ${theme.safeArea.bottom})`};

  display: flex;
  flex-direction: column;
  align-items: center;
`;

// 가운데가 밝은 무대에 바닥 그림자를 깔아, 봄이가 무대 위에 선 것처럼 보이게 한다.
// 모달 위쪽과 양옆 끝까지 채워 모달 전체가 하나의 프로필 카드처럼 보이게 한다. 모서리는 공용 Modal(12px)과 맞춘다.
// 위쪽은 닫기 버튼이 먼저 당겨 둔 만큼(CloseButton)을 뺀 나머지만 당긴다.
const Stage = styled.div<{ isPC: boolean }>`
  overflow: hidden;
  position: relative;
  width: calc(100% + ${MODAL_PADDING.sheet.side * 2}px);
  height: ${({ isPC }) => (isPC ? '340px' : '300px')};
  margin: -${CLOSE_BUTTON_INSET}px -${MODAL_PADDING.sheet.side}px 0;
  border-radius: 12px 12px 0 0;

  display: flex;
  align-items: flex-end;
  justify-content: center;

  background: radial-gradient(
    ellipse at 50% 32%,
    ${({ theme }) => theme.colors.white} 0%,
    ${({ theme }) => theme.colors.primaryInfo} 72%
  );

  @media (width >= 769px) {
    width: ${({ isPC }) =>
      `calc(100% + ${(isPC ? MODAL_PADDING.center : MODAL_PADDING.wideSheet).side * 2}px)`};
    margin: ${({ isPC }) =>
      `-${CLOSE_BUTTON_INSET}px -${(isPC ? MODAL_PADDING.center : MODAL_PADDING.wideSheet).side}px 0`};
  }
`;

const Floor = styled.span`
  position: absolute;
  bottom: 20px;
  left: 50%;
  width: 56%;
  height: 20px;
  border-radius: 50%;

  background: radial-gradient(
    ellipse at center,
    rgb(0 0 0 / 14%) 0%,
    rgb(0 0 0 / 0%) 70%
  );

  transform: translateX(-50%);
`;

const BomiStand = styled.div`
  position: relative;
  z-index: ${({ theme }) => theme.zIndex.content};
  margin-bottom: 28px;
`;

const Sparkle = styled(Sparkles)<{ side: 'left' | 'right' }>`
  position: absolute;
  top: ${({ side }) => (side === 'left' ? '28px' : '64px')};
  right: ${({ side }) => (side === 'right' ? '28px' : 'auto')};
  left: ${({ side }) => (side === 'left' ? '28px' : 'auto')};

  color: ${({ theme }) => theme.colors.primaryBomBom};

  opacity: 0.45;
`;

const Info = styled.div`
  margin-top: 16px;

  display: flex;
  gap: 4px;
  flex-direction: column;
  align-items: center;
`;

const Nickname = styled.h2`
  padding: 0 8px;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t9Bold};
  text-align: center;

  word-break: break-all;
`;

const Caption = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const ItemList = styled.ul`
  margin-top: 16px;
  padding: 0 8px;

  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
`;

const ItemChip = styled.li`
  padding: 4px 12px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 999px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3SemiBold};
`;

// 스크롤 영역의 맨 위에 붙어(sticky) 모달 위·오른쪽 끝에서 12px 떨어진 곳에 머문다.
// sticky 기준이 스크롤 영역의 안쪽 여백 안쪽이라, top도 그 여백만큼 위로 당긴다.
// 자리를 차지하지 않도록 아래 margin으로 자기 높이를 되돌린다. 무대는 남은 12px만 더 당긴다(Stage).
const CloseButton = styled.button<{ isPC: boolean }>`
  position: sticky;
  top: ${CLOSE_BUTTON_INSET - MODAL_PADDING.sheet.top}px;
  z-index: ${({ theme }) => theme.zIndex.elevated};
  width: ${CLOSE_BUTTON_SIZE}px;
  height: ${CLOSE_BUTTON_SIZE}px;
  margin: -${MODAL_PADDING.sheet.top - CLOSE_BUTTON_INSET}px -${MODAL_PADDING.sheet.side - CLOSE_BUTTON_INSET}px -${CLOSE_BUTTON_SIZE}px 0;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgb(0 0 0 / 8%);

  display: flex;
  flex-shrink: 0;
  align-items: center;
  align-self: flex-end;
  justify-content: center;

  background-color: ${({ theme }) => `${theme.colors.white}CC`};
  color: ${({ theme }) => theme.colors.textSecondary};

  @media (width >= 769px) {
    top: ${({ isPC }) =>
      `${CLOSE_BUTTON_INSET - (isPC ? MODAL_PADDING.center : MODAL_PADDING.wideSheet).top}px`};
    margin: ${({ isPC }) => {
      const padding = isPC ? MODAL_PADDING.center : MODAL_PADDING.wideSheet;
      return `-${padding.top - CLOSE_BUTTON_INSET}px -${padding.side - CLOSE_BUTTON_INSET}px -${CLOSE_BUTTON_SIZE}px 0`;
    }};
  }
`;
