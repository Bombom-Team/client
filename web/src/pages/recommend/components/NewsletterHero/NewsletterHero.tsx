import { useDevice, sendMessageToRN, isWebView } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import SlideCardList from '../SlideCardList/SlideCardList';
import { useAuth } from '@/contexts/AuthContext';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import logo from '#/assets/avif/logo.avif';

const NewsletterHero = () => {
  const { t } = useTranslation();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const device = useDevice();
  const isPC = device === 'pc';

  const handleLoginClick = () => {
    if (isWebView())
      sendMessageToRN({
        type: 'SHOW_LOGIN_SCREEN',
      });
    else navigate({ to: '/login' });
  };

  return (
    <>
      {isLoggedIn ? (
        <SlideCardList />
      ) : (
        <Container>
          <HeroContent isPC={isPC}>
            <HeroIcon src={logo} alt="logo" width={48} height={48} />
            <HeroTitle isPC={isPC}>{t('recommend.hero.title')}</HeroTitle>
            <HeroSubtitle isPC={isPC}>
              {t('recommend.hero.subtitle')}
            </HeroSubtitle>
            <CTAButton
              isPC={isPC}
              onClick={() => {
                handleLoginClick();
                trackEvent({
                  category: 'Navigation',
                  action: '로그인 버튼 클릭',
                  label: '추천 페이지 Hero',
                });
              }}
            >
              {t('recommend.hero.cta')}
            </CTAButton>
          </HeroContent>
        </Container>
      )}
    </>
  );
};

export default NewsletterHero;

const Container = styled.div`
  overflow: hidden;
  width: 100%;
  border-radius: 16px;

  background: transparent;
`;

const HeroContent = styled.div<{ isPC: boolean }>`
  z-index: ${({ theme }) => theme.zIndex.content};
  width: 100%;
  height: ${({ isPC }) => (isPC ? '280px' : '200px')};

  display: flex;
  gap: ${({ isPC }) => (isPC ? '16px' : '12px')};
  flex-direction: column;
  align-items: center;
  justify-content: center;

  background: linear-gradient(135deg, #f96 0%, #fe5e04 100%);
  text-align: center;
`;

const HeroIcon = styled.img``;

const HeroTitle = styled.h1<{ isPC: boolean }>`
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme, isPC }) =>
    isPC ? theme.fonts.t11Bold : theme.fonts.t10Bold};

  word-break: keep-all;
`;

const HeroSubtitle = styled.p<{ isPC: boolean }>`
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme, isPC }) =>
    isPC ? theme.fonts.t6Regular : theme.fonts.t5Regular};

  opacity: 0.9;
  word-break: keep-all;
`;

const CTAButton = styled.button<{ isPC: boolean }>`
  width: fit-content;
  padding: 12px 24px;
  border: none;
  border-radius: 12px;

  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme, isPC }) =>
    isPC ? theme.fonts.t5Regular : theme.fonts.t3Regular};

  transition: all 0.2s ease;

  &:hover {
    box-shadow: 0 4px 12px rgb(0 0 0 / 15%);
    transform: translateY(-2px);
  }
`;
