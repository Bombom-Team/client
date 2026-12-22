import { Flex, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import MailIcon from '#/assets/svg/mail.svg';
import PlusIcon from '#/assets/svg/plus.svg';

const RequestNewsletterCard = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const navigate = useNavigate();

  const requestAddNewsletter = () => {
    navigate({ to: '/newsletter-requests' });
  };

  return (
    <Container
      type="button"
      onClick={requestAddNewsletter}
      aria-label={t('recommend.trendy.requestLabel')}
    >
      <IconSlot align="center" justify="center">
        <PlusIcon
          width={device === 'mobile' ? 12 : 14}
          height={device === 'mobile' ? 12 : 14}
        />
        <MailIcon
          width={device === 'mobile' ? 20 : 24}
          height={device === 'mobile' ? 20 : 24}
        />
      </IconSlot>
      <InfoBox>
        <Title>{t('recommend.trendy.requestTitle')}</Title>
        {device !== 'tablet' && (
          <Description>{t('recommend.trendy.requestDescription')}</Description>
        )}
      </InfoBox>
    </Container>
  );
};

export default RequestNewsletterCard;

const Container = styled.button`
  width: 100%;
  min-height: 80px;
  padding: 12px;
  border: 1.5px dashed ${({ theme }) => theme.colors.primaryLight};
  border-radius: 16px;

  display: flex;
  gap: 12px;
  align-items: center;

  background: ${({ theme }) => theme.colors.white};
  text-align: left;

  box-sizing: border-box;

  cursor: pointer;

  transition:
    box-shadow 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;

  &:hover {
    box-shadow: 0 8px 25px -8px rgb(254 94 4 / 20%);

    background: ${({ theme }) => theme.colors.primaryInfo};

    border-color: ${({ theme }) => theme.colors.primaryBomBom};
  }
`;

const IconSlot = styled(Flex)`
  width: 64px;
  height: 64px;
  border-radius: 16px;

  flex-shrink: 0;

  background: ${({ theme }) => theme.colors.primaryInfo};
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const InfoBox = styled.div`
  min-height: 64px;

  display: flex;
  gap: 4px;
  flex: 1;
  flex-direction: column;
  justify-content: center;
`;

const Title = styled.span`
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const Description = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;
