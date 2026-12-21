import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import firecrackerIcon from '#/assets/avif/fire-cracker.avif';

function EmptyUnreadCard() {
  const { t } = useTranslation();
  return (
    <Container>
      <img src={firecrackerIcon} alt="firecracker" width={96} height={96} />
      <EmptyTitle>{t('detail.todayUnread.emptyTitle')}</EmptyTitle>

      <DescriptionWrapper>
        <Lead>{t('detail.todayUnread.emptyLead')}</Lead>
        <Support>{t('detail.todayUnread.emptySupport')}</Support>
      </DescriptionWrapper>
    </Container>
  );
}

export default EmptyUnreadCard;

const Container = styled.section`
  width: 100%;
  padding: 20px;

  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const EmptyTitle = styled.h4`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
  text-align: center;
`;

const DescriptionWrapper = styled.div`
  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const Lead = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
  text-align: center;
`;

const Support = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;
`;
