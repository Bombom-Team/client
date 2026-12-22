import { Flex, Text, useModal } from '@bombom/shared/ui-web';
import { useDevice, type Device } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import MaeilMailSubscribeModal from './MaeilMailSubscribeModal';
import { MAEIL_MAIL_LANDING_CONFIG, TRACKS } from '../constants/subscribe';
import { queries } from '@/apis/queries';
import logo from '@/assets/avif/logo.avif';
import MaeilMailLogo from '@/assets/svg/maeilmail-logo.svg';

import { MAEIL_MAIL_URL } from '@/constants/urls';
import { useAuth } from '@/contexts/AuthContext';
import { track } from '@/libs/posthog';

const LandingHero = () => {
  const { isLoggedIn } = useAuth();
  const device = useDevice();
  const { modalRef, isOpen, openModal, closeModal } = useModal();

  const { data: subscription } = useQuery({
    ...queries.nativeMaeilMailSubscription(),
    enabled: isLoggedIn,
  });

  const subscribedTracks = subscription?.tracks ?? [];
  const subscribed = subscribedTracks.length > 0;

  const subscribedTrackLabels = TRACKS.reduce<string[]>((acc, track) => {
    if (subscribedTracks.includes(track.value)) acc.push(track.label);
    return acc;
  }, []);

  const redirectLandingPage = () => {
    track('newsletter_subscribe_clicked');
    window.location.href = `https://www.bombom.news/login?redirect=${encodeURIComponent(MAEIL_MAIL_URL)}`;
  };

  return (
    <Container>
      <Content device={device}>
        <LogoRow device={device}>
          <Flex align="center" gap={10}>
            <BomBomLogo src={logo} alt="봄봄" device={device} />
            <Text color="textPrimary" font="t11Bold">
              봄봄
            </Text>
          </Flex>

          <CrossSign>×</CrossSign>

          <MaeilMailLogo width={device === 'mobile' ? 120 : 148} />
        </LogoRow>

        <HeroTitleSection>
          <HeadlineLine device={device}>
            하루 한 문제, 기술면접 준비
          </HeadlineLine>
          <HeadlineLine device={device}>
            <BrandGreen primaryColor={MAEIL_MAIL_LANDING_CONFIG.primaryColor}>
              매일메일
            </BrandGreen>
            을 <BrandOrange>봄봄</BrandOrange>에서
          </HeadlineLine>
        </HeroTitleSection>

        <Description>
          매일 하나의 기술 면접 질문을 받아보며
          <br />
          면접 감각을 꾸준히 쌓아보세요.
        </Description>
        <WarnText font="t5Bold">
          * 봄봄에서만 읽을 수 있는 뉴스레터예요.
        </WarnText>

        <CtaArea>
          <MessageSlot>
            {subscribed && (
              <Flex align="center" gap={8}>
                <SuccessMark>✓</SuccessMark>
                <SubText>
                  <Highlight>{subscribedTrackLabels.join(' · ')}</Highlight>{' '}
                  구독 완료!
                </SubText>
              </Flex>
            )}
          </MessageSlot>
          {subscribed ? (
            <SubscribeButton onClick={openModal} disabled>
              구독 완료
            </SubscribeButton>
          ) : isLoggedIn ? (
            <SubscribeButton
              onClick={() => {
                track('newsletter_subscribe_clicked');
                openModal();
              }}
            >
              구독하기
            </SubscribeButton>
          ) : (
            <SubscribeButton onClick={redirectLandingPage}>
              로그인하고 구독하기
            </SubscribeButton>
          )}
        </CtaArea>
      </Content>

      <MaeilMailSubscribeModal
        modalRef={modalRef}
        isOpen={isOpen}
        closeModal={closeModal}
        onSubscribeSuccess={closeModal}
      />
    </Container>
  );
};

export default LandingHero;

const Container = styled.div`
  height: 85vh;

  display: flex;
  align-items: center;
  justify-content: center;
`;

const Content = styled.main<{ device: Device }>`
  width: 100%;
  max-width: ${({ device }) => (device === 'mobile' ? '100%' : '560px')};
  padding: ${({ device }) => (device === 'mobile' ? '0 24px' : '0 32px')};

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '24px' : '32px')};
  flex-direction: column;
  align-items: center;
`;

const LogoRow = styled.div<{ device: Device }>`
  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '12px' : '24px')};
  align-items: center;
  justify-content: center;
`;

const BomBomLogo = styled.img<{ device: Device }>`
  width: ${({ device }) => (device === 'mobile' ? '32px' : '44px')};
  height: ${({ device }) => (device === 'mobile' ? '32px' : '44px')};
  border-radius: ${({ device }) => (device === 'mobile' ? '10px' : '14px')};
  box-shadow:
    0 2px 0 oklch(15% 0.02 55deg / 12%),
    0 4px 12px oklch(15% 0.02 55deg / 10%);
`;

const CrossSign = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t10Regular};
`;

const HeadlineLine = styled.p<{ device: Device }>`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme, device }) =>
    device === 'mobile'
      ? theme.fonts.t11Bold
      : device === 'tablet'
        ? theme.fonts.t12Bold
        : theme.fonts.t13Bold};
  letter-spacing: -0.03em;
`;

const BrandGreen = styled.span<{ primaryColor: string }>`
  color: ${({ primaryColor }) => primaryColor};
`;

const BrandOrange = styled.span`
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const HeroTitleSection = styled(Flex)`
  gap: 4px;
  flex-direction: column;
  align-items: center;

  text-align: center;
`;

const Description = styled.p`
  max-width: 480px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
  text-align: center;
`;

const MessageSlot = styled.div`
  min-height: 18px;

  display: flex;
  align-items: center;
  justify-content: center;
`;

const CtaArea = styled.div`
  width: 100%;
  max-width: 480px;

  display: flex;
  gap: 12px;
  flex-direction: column;
  align-items: center;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const SuccessMark = styled.span`
  width: 18px;
  height: 18px;
  border-radius: 50%;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const Highlight = styled.span`
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font-weight: 700;
`;

const WarnText = styled(Text)`
  color: ${({ theme }) => theme.colors.primaryBomBom};
  text-align: center;
`;

const SubText = styled(Text)`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
  text-align: center;
`;
const SubscribeButton = styled.button`
  width: 100%;
  height: 52px;
  padding: 0 24px;
  border: none;
  border-radius: 12px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: oklch(15% 0.02 55deg);
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t6Bold};

  transition: background-color 150ms ease;

  &:hover {
    background-color: oklch(22% 0.02 55deg);
  }

  &:active {
    background-color: oklch(12% 0.02 55deg);
  }

  &:disabled {
    background-color: ${({ theme }) => theme.colors.icons};
    cursor: not-allowed;
  }
`;
