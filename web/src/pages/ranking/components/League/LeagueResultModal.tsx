import { Button, Modal, useDevice, useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useIsOtherDialogClosed } from '../../hooks/useIsOtherDialogClosed';
import { useLeagueResultText } from '../../hooks/useLeagueResultText';
import LeagueGem from '@/components/LeagueGem/LeagueGem';
import { useLeagueName } from '@/hooks/useLeagueName';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import type { LeagueLastResult } from '@/apis/league/league.api';

interface LeagueResultModalProps {
  lastResult: LeagueLastResult;
  onClose: () => void;
}

// 그대로 남은 사람에게는 순위만, 내려간 사람에게는 새로 시작하는 리그만 조용히 알린다.
const LeagueResultModal = ({ lastResult, onClose }: LeagueResultModalProps) => {
  const { t } = useTranslation();
  const { getLeagueName } = useLeagueName();
  const lastGroupText = useLeagueResultText(lastResult);
  const device = useDevice();
  const isPC = device === 'pc';
  const isOtherDialogClosed = useIsOtherDialogClosed();
  // 한 번만 보여 주는 결과라 바깥을 잘못 눌러 지나치지 않게 버튼으로만 닫는다.
  const { modalRef, isOpen, openModal, closeModal } = useModal({
    closeOnBackdropClick: false,
    onClose,
  });
  const { result, nextTier, rank, score } = lastResult;
  const league = getLeagueName(nextTier);
  const isDemoted = result === 'DEMOTED';

  useTrackedView(
    'league_result_viewed',
    { tier: nextTier, league_result: isDemoted ? 'demoted' : 'stayed' },
    isOpen,
  );

  useEffect(() => {
    if (isOtherDialogClosed) openModal();
  }, [isOtherDialogClosed, openModal]);

  return (
    <Modal
      trackingName="league_result"
      modalRef={modalRef}
      isOpen={isOpen}
      closeModal={closeModal}
      position={isPC ? 'center' : 'bottom'}
      showCloseButton={false}
    >
      <Container isPC={isPC}>
        <LeagueGem tier={nextTier} size={72} />
        <Title>
          {isDemoted
            ? t('ranking.league.result.demoted', { league })
            : t('ranking.league.result.stayed', { league })}
        </Title>
        <LastRecord>
          {t('ranking.league.result.lastRecord', {
            group: lastGroupText,
            rank,
            score,
          })}
        </LastRecord>
        <ConfirmButton onClick={closeModal}>
          {t('ranking.league.result.confirm')}
        </ConfirmButton>
      </Container>
    </Modal>
  );
};

export default LeagueResultModal;

const Container = styled.div<{ isPC: boolean }>`
  width: ${({ isPC }) => (isPC ? '320px' : '100%')};
  max-width: 100%;
  padding: ${({ isPC, theme }) =>
    isPC ? '0' : `0 4px ${theme.safeArea.bottom}`};

  display: flex;
  flex-direction: column;
  align-items: center;
`;

const Title = styled.h2`
  margin-top: 12px;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
  text-align: center;

  word-break: keep-all;
`;

const LastRecord = styled.p`
  margin-top: 4px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;
`;

const ConfirmButton = styled(Button)`
  width: 100%;
  min-height: 52px;
  margin-top: 20px;

  font: ${({ theme }) => theme.fonts.t6Bold};
`;
