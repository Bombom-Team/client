import { Button, Modal, useModal } from '@bombom/shared/ui-web';
import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useIsOtherDialogClosed } from '../../hooks/useIsOtherDialogClosed';
import { useLeagueResultText } from '../../hooks/useLeagueResultText';
import { playLeaguePromotion } from '../../utils/leaguePromotionScene';
import LeagueGem from '@/components/LeagueGem/LeagueGem';
import { useLeagueName } from '@/hooks/useLeagueName';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import type { LeagueLastResult } from '@/apis/league/league.api';

// 등급 이름을 새기는 글꼴. 승급한 사람만 보므로 이 화면에서만, 쓰는 글자(영문 대문자)만 불러온다.
const TIER_FONT_STYLESHEET_URL =
  'https://fonts.googleapis.com/css2?family=Cinzel:wght@900&display=swap&text=ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// 두 언어에서 같은 글자를 쓴다.
const RANK_UP_LABEL = 'RANK UP';

// 연출에 쓰는 라이브러리를 이 안에 못 받으면 빈 화면에 두지 않고 결과만 보여 준다.
const SCENE_START_TIMEOUT_MS = 4000;

interface LeaguePromotionModalProps {
  lastResult: LeagueLastResult;
  onClose: () => void;
}

const LeaguePromotionModal = ({
  lastResult,
  onClose,
}: LeaguePromotionModalProps) => {
  const { t } = useTranslation();
  const { getLeagueName } = useLeagueName();
  const lastGroupText = useLeagueResultText(lastResult);
  const isOtherDialogClosed = useIsOtherDialogClosed();
  // 한 번만 보여 주는 결과라 버튼으로만 닫는다.
  const { modalRef, isOpen, openModal, closeModal } = useModal({
    closeOnBackdropClick: false,
    onClose,
  });
  const shouldReduceMotion = useReducedMotion() ?? false;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [isSceneUnavailable, setIsSceneUnavailable] = useState(false);
  const { tier, nextTier, rank, score } = lastResult;
  // 움직임을 줄인 기기와 연출을 재생할 수 없는 기기에는 새 보석과 결과만 바로 보여 준다.
  const isStill = shouldReduceMotion || isSceneUnavailable;

  useTrackedView(
    'league_result_viewed',
    { tier: nextTier, league_result: 'promoted' },
    isOpen,
  );

  useEffect(() => {
    if (isOtherDialogClosed) openModal();
  }, [isOtherDialogClosed, openModal]);

  useEffect(() => {
    if (!isOpen || isStill) return;

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => setIsSceneUnavailable(true),
      SCENE_START_TIMEOUT_MS,
    );

    const startScene = async () => {
      if (!canvasRef.current || !textRef.current) return;

      try {
        await playLeaguePromotion({
          canvas: canvasRef.current,
          textContainer: textRef.current,
          fromTier: tier,
          toTier: nextTier,
          signal: controller.signal,
        });
      } catch {
        if (!controller.signal.aborted) setIsSceneUnavailable(true);
      } finally {
        clearTimeout(timeoutId);
      }
    };

    startScene();

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [isOpen, isStill, tier, nextTier]);

  return (
    <Modal
      trackingName="league_promotion"
      modalRef={modalRef}
      isOpen={isOpen}
      closeModal={closeModal}
      position="fullscreen"
      showCloseButton={false}
    >
      <link rel="stylesheet" href={TIER_FONT_STYLESHEET_URL} />
      <Stage>
        {isStill ? (
          <StillGem tier={nextTier} size={212} />
        ) : (
          <SceneCanvas ref={canvasRef} aria-hidden="true" />
        )}
        <TextArea ref={textRef} isVisible={isStill}>
          <TierTitle aria-hidden="true">
            {t(`ranking.league.tier.${nextTier}`, { lng: 'en' })}
          </TierTitle>
          <RankUp>{RANK_UP_LABEL}</RankUp>
          <LeagueTitle>{getLeagueName(nextTier)}</LeagueTitle>
          <LastRecord>
            {t('ranking.league.result.promotedRecord', {
              group: lastGroupText,
              rank,
              score,
            })}
          </LastRecord>
          <NewGem>
            {t('ranking.league.result.newGem', {
              shape: t(`ranking.league.result.gemShape.${nextTier}`),
            })}
          </NewGem>
          <ContinueButton onClick={closeModal}>
            {t('ranking.league.result.continue')}
          </ContinueButton>
        </TextArea>
      </Stage>
    </Modal>
  );
};

export default LeaguePromotionModal;

const shine = keyframes`
  0% { background-position: 100% 0; }
  60%, 100% { background-position: -50% 0; }
`;

/* 밤하늘 무대라 흰 모달 배경과 안쪽 여백을 덮고 화면 전체를 채운다. */
const Stage = styled.div`
  overflow: hidden;
  position: absolute;

  background: #05060c;

  inset: 0;
`;

const SceneCanvas = styled.canvas`
  position: absolute;
  width: 100%;
  height: 100%;

  display: block;

  inset: 0;
`;

const StillGem = styled(LeagueGem)`
  position: absolute;
  top: 32%;
  left: 50%;

  transform: translate(-50%, -50%);
`;

/* 연출이 시작되면 leaguePromotionScene이 자식을 차례로 띄운다. */
const TextArea = styled.div<{ isVisible: boolean }>`
  visibility: ${({ isVisible }) => (isVisible ? 'visible' : 'hidden')};
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 100%;
  min-height: 37%;
  max-width: 420px;
  padding: ${({ theme }) => `0 28px calc(${theme.safeArea.bottom} + 40px)`};

  display: flex;
  flex-direction: column;
  align-items: center;

  color: ${({ theme }) => theme.colors.white};
  text-align: center;

  transform: translateX(-50%);
`;

/* 금속에 새긴 영어 이름. 은빛 띠가 글자 위를 천천히 지나간다. */
const TierTitle = styled.p`
  background: linear-gradient(
    100deg,
    #8c9bbd 0%,
    #fff 35%,
    #c9d5ee 50%,
    #fff 62%,
    #8c9bbd 100%
  );
  background-clip: text;
  background-size: 250% 100%;
  color: transparent;
  font-family: Cinzel, serif;
  font-weight: 900;
  font-size: 34px;
  line-height: 1;
  letter-spacing: 0.14em;

  animation: ${shine} 2.6s ease-in-out infinite;

  filter: drop-shadow(0 2px 10px rgb(150 180 255 / 35%));
  text-transform: uppercase;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const RankUp = styled.p`
  margin-top: 12px;

  color: #e9c978;
  font: ${({ theme }) => theme.fonts.t4Bold};
  letter-spacing: 0.06em;
`;

const LeagueTitle = styled.h2`
  margin: 4px 0;
  font: ${({ theme }) => theme.fonts.t11Bold};
`;

const LastRecord = styled.p`
  color: #bfc7da;
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const NewGem = styled.p`
  margin: 12px 0 20px;
  padding: 4px 12px;
  border-radius: 12px;

  background: ${({ theme }) => `${theme.colors.white}1A`};
  font: ${({ theme }) => theme.fonts.t4Bold};
`;

const ContinueButton = styled(Button)`
  width: 100%;
  min-height: 56px;
  margin-top: auto;
  box-shadow: 0 8px 24px rgb(254 94 4 / 35%);

  font: ${({ theme }) => theme.fonts.t6Bold};
`;
