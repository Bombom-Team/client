import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

const NewsletterSubscribeGuide = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device !== 'pc';

  return (
    <Container>
      <SubscribeHeader>
        <SubscribeTitle>{t('newsletterDetail.guide.title')}</SubscribeTitle>
      </SubscribeHeader>

      <SubscribeContent>
        <StepsWrapper isMobile={isMobile}>
          <StepItem isMobile={isMobile}>
            <StepNumber>1</StepNumber>
            <StepContent>
              <StepTitle>{t('newsletterDetail.guide.clickTitle')}</StepTitle>
              <StepDescription>
                {t('newsletterDetail.guide.clickDescription')}
              </StepDescription>
            </StepContent>
          </StepItem>
          <StepItem isMobile={isMobile}>
            <StepNumber>2</StepNumber>
            <StepContent>
              <StepTitle>{t('newsletterDetail.guide.visitTitle')}</StepTitle>
              <StepDescription>
                {t('newsletterDetail.guide.visitDescription')}
              </StepDescription>
            </StepContent>
          </StepItem>
          <StepItem isMobile={isMobile}>
            <StepNumber>3</StepNumber>
            <StepContent>
              <StepTitle>{t('newsletterDetail.guide.pasteTitle')}</StepTitle>
              <StepDescription>
                {t('newsletterDetail.guide.pasteDescription')}
              </StepDescription>
              <StepDescription>
                {t('newsletterDetail.guide.pasteTip')}
              </StepDescription>
            </StepContent>
          </StepItem>
          <StepItem isMobile={isMobile}>
            <StepNumber>4</StepNumber>
            <StepContent>
              <StepTitle>{t('newsletterDetail.guide.confirmTitle')}</StepTitle>
              <StepDescription>
                {t('newsletterDetail.guide.confirmDescription')}
              </StepDescription>
            </StepContent>
          </StepItem>
        </StepsWrapper>
      </SubscribeContent>
    </Container>
  );
};

export default NewsletterSubscribeGuide;

const Container = styled.div`
  padding: 8px 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 8px;

  display: flex;
  gap: 8px;
  flex-direction: column;
  align-items: center;

  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const SubscribeHeader = styled.div`
  width: 100%;
  padding: 8px 0;
`;

const SubscribeTitle = styled.h3`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const SubscribeContent = styled.div`
  width: 100%;
  padding: 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.dividers};
`;

const StepsWrapper = styled.div<{ isMobile: boolean }>`
  position: relative;
  padding: ${({ isMobile }) => (isMobile ? '12px 16px' : '20px 16px')};

  &::before {
    position: absolute;
    top: ${({ isMobile }) => (isMobile ? '28px' : '36px')};
    bottom: ${({ isMobile }) => (isMobile ? '60px' : '68px')};
    left: 32px;
    width: 2px;

    background: ${({ theme }) => theme.colors.dividers};

    content: '';
  }
`;

const StepItem = styled.div<{ isMobile: boolean }>`
  position: relative;
  margin-bottom: ${({ isMobile }) => (isMobile ? '20px' : '32px')};

  display: flex;
  gap: 16px;
  align-items: flex-start;

  &:last-child {
    margin-bottom: 0;
  }
`;

const StepNumber = styled.span`
  z-index: ${({ theme }) => theme.zIndex.content};
  width: 32px;
  height: 32px;
  border: 2px solid ${({ theme }) => theme.colors.white};
  border-radius: 50%;
  box-shadow: 0 2px 8px rgb(0 0 0 / 10%);

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const StepContent = styled.div`
  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const StepTitle = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const StepDescription = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;
