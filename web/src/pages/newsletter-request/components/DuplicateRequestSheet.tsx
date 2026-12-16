import { Button, Modal, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import type { Ref } from 'react';

// 내가 낸 신청이나 이미 공감한 신청에는 공감을 다시 보내지 않고 내 신청으로 안내한다.
export type DuplicateRelation = 'none' | 'liked' | 'mine';

interface DuplicateRequestSheetProps {
  modalRef: Ref<HTMLDivElement | null>;
  isOpen: boolean;
  closeModal: () => void;
  name: string;
  requestCount: number | null;
  relation: DuplicateRelation;
  isPending: boolean;
  onLike: () => void;
  onViewMine: () => void;
}

// 번역은 렌더링할 때 한다. 모듈을 불러올 때는 i18n이 아직 초기화되지 않았을 수 있다
const SHEET_TEXTS = {
  mine: {
    title: 'newsletterRequest.duplicate.mineTitle',
    description: 'newsletterRequest.duplicate.mineDescription',
  },
  liked: {
    title: 'newsletterRequest.duplicate.likedTitle',
    description: 'newsletterRequest.duplicate.likedDescription',
  },
} as const;

const getRequestedTitle = (requestCount: number | null) =>
  requestCount === null
    ? t('newsletterRequest.duplicate.requestedTitle')
    : t('newsletterRequest.duplicate.requestedTitleWithCount', {
        count: requestCount,
      });

const DuplicateRequestSheet = ({
  modalRef,
  isOpen,
  closeModal,
  name,
  requestCount,
  relation,
  isPending,
  onLike,
  onViewMine,
}: DuplicateRequestSheetProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device === 'mobile';
  const isAlreadyMine = relation !== 'none';

  return (
    <Modal
      trackingName="request_duplicate"
      modalRef={modalRef}
      isOpen={isOpen}
      closeModal={closeModal}
      position={isMobile ? 'bottom' : 'center'}
      showCloseButton={false}
    >
      <Container isMobile={isMobile}>
        <HeadWrapper>
          <Title>
            {isAlreadyMine
              ? t(SHEET_TEXTS[relation].title)
              : getRequestedTitle(requestCount)}
          </Title>
          <Description>
            {isAlreadyMine
              ? t(SHEET_TEXTS[relation].description)
              : t('newsletterRequest.duplicate.likeDescription')}
          </Description>
        </HeadWrapper>
        <FoundBox>{name}</FoundBox>
        <ButtonWrapper>
          {isAlreadyMine ? (
            <PrimaryButton onClick={onViewMine}>
              {t('newsletterRequest.duplicate.viewMine')}
            </PrimaryButton>
          ) : (
            <PrimaryButton onClick={onLike} disabled={isPending}>
              {t('newsletterRequest.item.metooLong')}
            </PrimaryButton>
          )}
          <TextButton variant="transparent" onClick={closeModal}>
            {t('newsletterRequest.duplicate.requestOther')}
          </TextButton>
        </ButtonWrapper>
      </Container>
    </Modal>
  );
};

export default DuplicateRequestSheet;

const Container = styled.div<{ isMobile: boolean }>`
  width: ${({ isMobile }) => (isMobile ? '100%' : '400px')};
  max-width: 100%;
  padding: 8px 4px 4px;

  display: flex;
  gap: 20px;
  flex-direction: column;
`;

const HeadWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t8Bold};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const FoundBox = styled.div`
  padding: 16px;
  border-radius: 16px;

  background-color: ${({ theme }) => theme.colors.disabledBackground};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const ButtonWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const PrimaryButton = styled(Button)`
  width: 100%;
  height: 52px;

  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const TextButton = styled(Button)`
  width: 100%;
  height: 44px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;
