import { Modal, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import RankerBomi from './RankerBomi';
import type { RankerBomiTarget } from '../types/rankerBomi';
import type { Ref } from 'react';

interface RankerBomiModalProps {
  ranker: RankerBomiTarget | null;
  modalRef: Ref<HTMLDivElement | null>;
  isOpen: boolean;
  closeModal: () => void;
}

// 랭킹에서 회원의 봄이를 눌렀을 때 그 회원이 꾸민 봄이 전신을 크게 보여 준다
const RankerBomiModal = ({
  ranker,
  modalRef,
  isOpen,
  closeModal,
}: RankerBomiModalProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';

  return (
    <Modal
      trackingName="ranker_bomi"
      modalRef={modalRef}
      isOpen={isOpen && ranker !== null}
      closeModal={closeModal}
      position={isPC ? 'center' : 'bottom'}
      aria-labelledby="ranker-bomi-title"
    >
      {ranker && (
        <Container isPC={isPC}>
          <Title id="ranker-bomi-title">
            {t('ranking.bomi.title', { nickname: ranker.nickname })}
          </Title>
          <Stage>
            <RankerBomi bomi={ranker.bomi} size={isPC ? 320 : 280} isBlinking />
          </Stage>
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
    isPC ? '8px 4px 4px' : `8px 0 calc(16px + ${theme.safeArea.bottom})`};

  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;
`;

// 닉네임이 길어도 오른쪽 위 닫기 버튼(36px)에 가리지 않게 양옆을 비운다
const Title = styled.h2`
  padding: 0 40px;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t8Bold};
  text-align: center;

  word-break: keep-all;
`;

// 꾸미기 화면 미리보기처럼 연한 바탕 위에 세운다
const Stage = styled.div`
  width: 100%;
  padding-top: 24px;
  border-radius: 20px;

  display: flex;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryInfo};
`;
