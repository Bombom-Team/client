import { isWebView } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Bell, Headset, Megaphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import HubMemberSummary from './HubMemberSummary';
import HubMenuItem from './HubMenuItem';
import HubMenuSection from './HubMenuSection';
import { queries } from '@/apis/queries';
import LoginButton from '@/components/Header/LoginButton';
import { MOBILE_HORIZONTAL_PADDING } from '@/components/PageLayout/PageLayout.constants';
import { useAuth } from '@/contexts/AuthContext';
import { useLogoutMutation } from '@/hooks/useLogoutMutation';

const MyPageHub = () => {
  const { t } = useTranslation();
  const { userProfile } = useAuth();
  // 모바일 헤더의 고객센터 버튼을 이 메뉴로 옮겨, 읽지 않은 문의 답변도 여기서 알린다
  const { data: unreadStatus } = useQuery({
    ...queries.inquiryUnreadStatus(),
    enabled: !!userProfile,
  });
  const { mutate: mutateLogout } = useLogoutMutation();

  const handleLogoutClick = () => {
    mutateLogout();
  };

  return (
    <Container>
      {userProfile ? (
        <HubMemberSummary userProfile={userProfile} />
      ) : (
        <LoginPrompt>
          <LoginPromptText>{t('my.hub.loginPrompt')}</LoginPromptText>
          <LoginButton />
        </LoginPrompt>
      )}

      <HubMenuSection title={t('my.hub.sections.support')}>
        {userProfile && isWebView() && (
          <HubMenuItem
            to="/my/notification"
            section="notifications"
            icon={Bell}
            label={t('my.tabs.notification')}
          />
        )}
        <HubMenuItem
          to="/notice"
          section="notice"
          icon={Megaphone}
          label={t('my.hub.menu.notice')}
        />
        <HubMenuItem
          to="/support"
          section="support"
          icon={Headset}
          label={t('my.hub.menu.support')}
          unreadLabel={
            unreadStatus?.hasUnread ? t('my.hub.unreadInquiry') : undefined
          }
        />
      </HubMenuSection>

      <Footer>
        {userProfile && (
          <FooterButton type="button" onClick={handleLogoutClick}>
            {t('header.profile.logout')}
          </FooterButton>
        )}
        <FooterLink to="/privacy-policy">
          {t('my.profile.privacyPolicy')}
        </FooterLink>
      </Footer>
    </Container>
  );
};

export default MyPageHub;

const Container = styled.div`
  width: 100%;

  display: flex;
  flex-direction: column;
`;

const LoginPrompt = styled.div`
  padding: 8px 0 24px;

  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
`;

const LoginPromptText = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6SemiBold};
`;

// 섹션 구분선처럼 페이지 좌우 여백만큼 바깥으로 넓혀 화면 끝까지 닿게 한다
const Footer = styled.div`
  margin: 0 -${MOBILE_HORIZONTAL_PADDING}px;
  padding: 24px ${MOBILE_HORIZONTAL_PADDING}px 8px;
  border-top: 8px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const FooterButton = styled.button`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const FooterLink = styled(Link)`
  margin-left: auto;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  text-decoration: none;
`;
