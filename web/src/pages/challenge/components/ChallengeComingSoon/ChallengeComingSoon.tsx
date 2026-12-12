import { theme } from '@bombom/shared';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { MOBILE_HORIZONTAL_PADDING } from '@/components/PageLayout/PageLayout.constants';
import CalendarIcon from '#/assets/svg/calendar.svg';
import ChatIcon from '#/assets/svg/chat-bubble-dots.svg';
import StarIcon from '#/assets/svg/kid-star.svg';
import TrophyIcon from '#/assets/svg/trophy.svg';

const FEATURES = [
  { key: 'daily', Icon: CalendarIcon },
  { key: 'together', Icon: ChatIcon },
  { key: 'medal', Icon: StarIcon },
] as const;

// 챌린지 영어 지원을 보류하는 동안 영어 화면의 챌린지 route 대신 보여준다(docs/i18n.md의 챌린지)
const ChallengeComingSoon = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device !== 'pc';

  if (isMobile) {
    return (
      <MobileContainer>
        <TrophyIcon
          width={48}
          height={48}
          color={theme.colors.primaryBomBom}
          aria-hidden
        />
        <Heading as="h1" isMobile>
          {t('challenge.comingSoon.heading')}
        </Heading>
        <Description isMobile>
          {t('challenge.comingSoon.description')}
        </Description>
        <ExploreLink to="/" isMobile>
          {t('challenge.comingSoon.explore')}
        </ExploreLink>
      </MobileContainer>
    );
  }

  return (
    <Container>
      <TitleWrapper>
        <TitleIconBox>
          <TrophyIcon
            width={20}
            height={20}
            color={theme.colors.white}
            aria-hidden
          />
        </TitleIconBox>
        <Title>{t('challenge.comingSoon.title')}</Title>
      </TitleWrapper>

      <Content>
        <Heading isMobile={false}>{t('challenge.comingSoon.heading')}</Heading>
        <Description isMobile={false}>
          {t('challenge.comingSoon.description')}
        </Description>

        <FeatureList>
          {FEATURES.map(({ key, Icon }) => (
            <FeatureItem key={key}>
              <FeatureIconBox>
                <Icon width={22} height={22} aria-hidden />
              </FeatureIconBox>
              <FeatureTitle>
                {t(`challenge.comingSoon.features.${key}.title`)}
              </FeatureTitle>
              <FeatureDescription>
                {t(`challenge.comingSoon.features.${key}.description`)}
              </FeatureDescription>
            </FeatureItem>
          ))}
        </FeatureList>

        <ExploreLink to="/" isMobile={false}>
          {t('challenge.comingSoon.explore')}
        </ExploreLink>
      </Content>
    </Container>
  );
};

export default ChallengeComingSoon;

const Container = styled.div`
  width: 100%;
  max-width: 1280px;

  display: flex;
  gap: 24px;
  flex-direction: column;
`;

const TitleWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const TitleIconBox = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t11Bold};
`;

const Content = styled.section`
  max-width: 760px;
  padding-top: 16px;

  display: flex;
  flex-direction: column;
  align-items: flex-start;
`;

// 헤더와 하단 탭 사이에 스크롤 없이 들어오도록 BomBomPageLayout의 위아래 여백을 뺀 높이를 쓴다
const MobileContainer = styled.section`
  width: 100%;
  min-height: calc(
    100dvh - ${({ theme }) => theme.heights.headerMobile} -
      ${({ theme }) => theme.heights.bottomNav} -
      ${({ theme }) => theme.safeArea.top} -
      ${({ theme }) => theme.safeArea.bottom} -
      ${MOBILE_HORIZONTAL_PADDING * 2}px
  );
  padding: 24px 8px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  text-align: center;

  box-sizing: border-box;
`;

const Heading = styled.h2<{ isMobile: boolean }>`
  margin-top: ${({ isMobile }) => (isMobile ? '20px' : '0')};

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ isMobile, theme }) =>
    isMobile ? theme.fonts.t9Bold : theme.fonts.t13Bold};
`;

const Description = styled.p<{ isMobile: boolean }>`
  max-width: 560px;
  margin-top: ${({ isMobile }) => (isMobile ? '8px' : '12px')};

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ isMobile, theme }) =>
    isMobile ? theme.fonts.t5Regular : theme.fonts.t7Regular};
`;

const FeatureList = styled.ul`
  width: 100%;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: 24px;
`;

const FeatureItem = styled.li`
  min-width: 0;

  display: flex;
  gap: 8px;
  flex: 1;
  flex-direction: column;
`;

const FeatureIconBox = styled.span`
  width: 40px;
  height: 40px;
  border-radius: 12px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.backgroundHover};
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const FeatureTitle = styled.strong`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const FeatureDescription = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const ExploreLink = styled(Link, {
  shouldForwardProp: (prop) => prop !== 'isMobile',
})<{ isMobile: boolean }>`
  height: ${({ isMobile }) => (isMobile ? '48px' : '52px')};
  margin-top: ${({ isMobile }) => (isMobile ? '28px' : '40px')};
  padding: ${({ isMobile }) => (isMobile ? '0 24px' : '0 28px')};
  border-radius: 12px;

  display: inline-flex;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ isMobile, theme }) =>
    isMobile ? theme.fonts.t6Bold : theme.fonts.t7Bold};

  &:hover {
    background-color: ${({ theme }) => theme.colors.primaryDark};
  }
`;
