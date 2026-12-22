import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Trans, useTranslation } from 'react-i18next';
import { EVENT_STATUS_TYPE } from '../constants/constants';
import type { EventErrorStatus } from '../types/event';

interface NoticeModalProps {
  noticeType: EventErrorStatus;
  closeModal: () => void;
}

const NoticeModal = ({ noticeType, closeModal }: NoticeModalProps) => {
  const { t } = useTranslation();
  const getNoticeTitle = () => {
    if (noticeType === EVENT_STATUS_TYPE.notStarted) {
      return t('event.notice.notStarted');
    }

    return noticeType === EVENT_STATUS_TYPE.ended
      ? t('event.notice.ended')
      : t('event.notice.unavailable');
  };

  return (
    <Container>
      <ContentWrapper>
        <Title>{getNoticeTitle()}</Title>

        {noticeType === EVENT_STATUS_TYPE.unknownError ? (
          <Description>{t('event.notice.seeEventPage')}</Description>
        ) : (
          <Description>
            <Trans
              i18nKey="event.notice.startsAt"
              components={{ highlight: <HighLight /> }}
            />
          </Description>
        )}

        <ConfirmButton onClick={closeModal}>{t('event.close')}</ConfirmButton>
      </ContentWrapper>
    </Container>
  );
};

export default NoticeModal;

const Container = styled.div`
  width: 100%;

  display: flex;
  gap: 12px;
  flex-direction: column;
  align-items: center;
`;

const ContentWrapper = styled.div`
  width: 100%;
  min-width: 264px;
  padding: 0 8px;

  display: flex;
  gap: 24px;
  flex-direction: column;
  align-items: center;
`;

const Title = styled.h3`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t10Bold};
  text-align: center;
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t7Regular};
  text-align: center;
`;

const ConfirmButton = styled(Button)`
  width: 100%;
  max-width: 200px;

  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const HighLight = styled.strong`
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;
