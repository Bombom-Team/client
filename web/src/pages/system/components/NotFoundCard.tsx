import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

const NotFoundCard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const device = useDevice();
  const isMobile = device === 'mobile';

  const handleGoHome = () => {
    navigate({ to: '/' });
  };

  return (
    <Container isMobile={isMobile}>
      <StatusCode isMobile={isMobile}>404</StatusCode>

      <Title isMobile={isMobile}>{t('system.notFound.title')}</Title>

      <DescriptionWrapper>
        <Description>{t('system.notFound.description')}</Description>
        <Description>{t('system.notFound.descriptionDetail')}</Description>
      </DescriptionWrapper>

      <GoHomeButton onClick={handleGoHome}>
        {t('system.notFound.goHome')}
      </GoHomeButton>
    </Container>
  );
};

export default NotFoundCard;

const Container = styled.section<{ isMobile: boolean }>`
  width: 100%;
  height: 100dvh;
  padding: ${({ isMobile }) => (isMobile ? '16px' : '24px')};

  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const StatusCode = styled.strong<{ isMobile: boolean }>`
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ isMobile, theme }) =>
    isMobile ? theme.fonts.t13Bold : theme.fonts.t15Bold};
`;

const Title = styled.h1<{ isMobile: boolean }>`
  font: ${({ isMobile, theme }) =>
    isMobile ? theme.fonts.t9Bold : theme.fonts.t11Bold};
`;

const DescriptionWrapper = styled.div`
  display: flex;
  gap: 4px;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const Description = styled.p``;

const GoHomeButton = styled(Button)`
  max-width: 380px;
  margin-top: 12px;

  font: ${({ theme }) => theme.fonts.t7Bold};
`;
