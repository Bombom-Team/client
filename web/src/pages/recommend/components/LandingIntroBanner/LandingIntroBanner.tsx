import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { Trans, useTranslation } from 'react-i18next';
import { scaleByReducedFontScale } from '@/libs/webview/appFontScale';
import type { Device } from '@bombom/shared/ui-web';
import landingCharacter from '#/assets/avif/landing-banner-cat.avif';

const LandingIntroBanner = () => {
  const { t } = useTranslation();
  const device = useDevice();

  return (
    <Container to="/landing">
      <Content>
        <TextWrapper>
          <TextGroup>
            <Title device={device}>
              <Trans
                i18nKey="recommend.intro.title"
                components={{ highlight: <Highlight /> }}
              />
            </Title>
            <Description device={device}>
              {t('recommend.intro.description')}
            </Description>
          </TextGroup>
          <ActionText device={device}>{t('recommend.intro.action')}</ActionText>
        </TextWrapper>
        <CharacterImage
          src={landingCharacter}
          alt={t('recommend.intro.characterAlt')}
        />
      </Content>
    </Container>
  );
};

export default LandingIntroBanner;

const Container = styled(Link)`
  overflow: hidden;
  position: relative;
  width: 100%;
  padding: 0 clamp(24px, 5cqw, 56px);
  border-radius: 24px;

  display: flex;
  align-items: center;
  justify-content: center;

  background:
    radial-gradient(
      ellipse at top left,
      rgb(254 94 4 / 9%) 0%,
      rgb(254 94 4 / 4%) 44%,
      transparent 68%
    ),
    linear-gradient(135deg, #fff6ef 0%, #fffaf2 48%, #fff1e8 100%);

  cursor: pointer;
`;

const Content = styled.div`
  width: 100%;
  max-width: 420px;

  display: grid;
  gap: 12px;
  align-items: center;

  grid-template-columns: 1fr auto;
`;

const TextWrapper = styled.div`
  width: 100%;
  min-width: 0;

  display: flex;
  gap: clamp(4px, 1.5cqw, 12px);
  flex-direction: column;
`;

const TextGroup = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const Title = styled.p<{ device: Device }>`
  width: calc(100% + clamp(64px, 21cqw, 175px) + 12px);

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ device, theme }) => {
    if (device === 'mobile') {
      return theme.fonts.t8Bold;
    }
    if (device === 'tablet') {
      return theme.fonts.t9Bold;
    }
    return theme.fonts.t12Bold;
  }};
  font-size: clamp(
    ${scaleByReducedFontScale('max(16px, 1rem)')},
    3.8cqw,
    max(28px, 1.75rem)
  );
  line-height: 1.35;
`;

const Description = styled.p<{ device: Device }>`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ device, theme }) => {
    if (device === 'mobile') {
      return theme.fonts.t5Regular;
    }
    if (device === 'tablet') {
      return theme.fonts.t6Regular;
    }
    return theme.fonts.t7Regular;
  }};
  font-size: clamp(max(12px, 0.75rem), 2cqw, max(16px, 1rem));
  line-height: 1.5;

  word-break: keep-all;
`;

const Highlight = styled.span`
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const ActionText = styled.span<{ device: Device }>`
  padding: ${({ device }) => (device === 'mobile' ? '4px 10px' : '8px 12px')};
  border-radius: 24px;

  align-self: flex-start;

  background: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t4Bold};
  letter-spacing: -0.01em;
  white-space: nowrap;
`;

const CharacterImage = styled.img`
  width: clamp(64px, 21cqw, 175px);
  height: auto;
`;
