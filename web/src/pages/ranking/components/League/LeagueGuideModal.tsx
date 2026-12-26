import { Button, Modal, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useState, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import LeagueGuideRulePanel from './LeagueGuideRulePanel';
import LeagueGuideXpPanel from './LeagueGuideXpPanel';
import SegmentedTabs from '../SegmentedTabs';
import type { LeagueTier } from '@/apis/league/league.api';

type GuideTab = 'league' | 'xp';

interface LeagueGuideModalProps {
  modalRef: Ref<HTMLDivElement | null>;
  isOpen: boolean;
  closeModal: () => void;
  myTier: LeagueTier | null;
}

const LeagueGuideModal = ({
  modalRef,
  isOpen,
  closeModal,
  myTier,
}: LeagueGuideModalProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';
  const [selectedTab, setSelectedTab] = useState<GuideTab>('league');

  return (
    <Modal
      trackingName="league_guide"
      modalRef={modalRef}
      isOpen={isOpen}
      closeModal={closeModal}
      position={isPC ? 'center' : 'bottom'}
      showCloseButton={false}
    >
      <Container isPC={isPC}>
        <SegmentedTabs
          label={t('ranking.league.guide.tabsLabel')}
          options={[
            { value: 'league', label: t('ranking.league.guide.leagueTab') },
            { value: 'xp', label: t('ranking.league.guide.xpTab') },
          ]}
          selectedValue={selectedTab}
          onSelect={setSelectedTab}
        />
        {selectedTab === 'league' ? (
          <LeagueGuideRulePanel myTier={myTier} />
        ) : (
          <LeagueGuideXpPanel />
        )}
        <ConfirmButton onClick={closeModal}>
          {t('ranking.league.guide.confirm')}
        </ConfirmButton>
      </Container>
    </Modal>
  );
};

export default LeagueGuideModal;

const Container = styled.div<{ isPC: boolean }>`
  width: ${({ isPC }) => (isPC ? '400px' : '100%')};
  max-width: 100%;
  padding: ${({ isPC, theme }) =>
    isPC ? '0' : `0 4px ${theme.safeArea.bottom}`};

  display: flex;
  gap: 16px;
  flex-direction: column;
`;

const ConfirmButton = styled(Button)`
  width: 100%;
  min-height: 52px;

  font: ${({ theme }) => theme.fonts.t6Bold};
`;
