import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { observeExposure } from '@/libs/posthog/exposure';
import type { Device } from '@bombom/shared/ui-web';
import PromptScrollIcon from '#/assets/svg/arrow-down-to-line.svg';

const LandingHero = () => {
  const { t } = useTranslation();
  const device = useDevice();

  return (
    <Container
      ref={observeExposure('landing_section_viewed', { section: 'hero' })}
    >
      <TitleWrapper device={device}>
        <HeroBadge>{t('landing.hero.badge')}</HeroBadge>
        <Title device={device}>
          {t('landing.hero.titleLine1')}
          <br />
          <Highlight>{t('landing.hero.titleHighlight')}</Highlight>
        </Title>
        <Description device={device}>
          {t('landing.hero.descriptionLine1')}
          <br />
          {t('landing.hero.descriptionLine2')}
        </Description>
        <PromptScroll>
          {t('landing.hero.scroll')}
          <PromptScrollIcon />
        </PromptScroll>
      </TitleWrapper>
    </Container>
  );
};

export default LandingHero;

const Container = styled.section`
  width: 100%;
  min-height: 100vh;

  display: flex;
  align-items: center;
  justify-content: center;
`;

const TitleWrapper = styled.div<{ device: Device }>`
  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '20px' : '32px')};
  flex-direction: column;
  align-items: center;
  justify-content: center;

  text-align: center;
`;

const HeroBadge = styled.div`
  padding: 4px 12px;
  border: 1px solid ${({ theme }) => theme.colors.primaryLight};
  border-radius: 20px;

  background-color: ${({ theme }) => theme.colors.primaryInfo};
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const Title = styled.h2<{ device: Device }>`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t13Bold : theme.fonts.t15Bold};
`;

const Highlight = styled.span`
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const Description = styled.p<{ device: Device }>`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t6Regular : theme.fonts.t7Regular};
`;

const PromptScroll = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
  align-items: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;
