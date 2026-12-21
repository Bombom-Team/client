import { toast, isWebView } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback';
import UnreadDot from '../UnreadDot/UnreadDot';
import { postLogout } from '@/apis/auth/auth.api';
import { queries } from '@/apis/queries';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { accountLocaleStorage } from '@/libs/i18n/accountLocaleStorage';
import { trackAction } from '@/libs/posthog/actions';
import { syncPostHogMember } from '@/libs/posthog/syncPostHogMember';
import { copySubscriptionEmail } from '@/utils/copySubscriptionEmail';
import type { UserProfile } from '@/types/me';
import CopyIcon from '#/assets/svg/copy.svg';
import LogoutIcon from '#/assets/svg/logout.svg';
import MailIcon from '#/assets/svg/mail.svg';

interface ProfileDetailProps {
  userProfile: UserProfile;
  onClose?: () => void;
}

const ProfileDetail = ({ userProfile, onClose }: ProfileDetailProps) => {
  const { t } = useTranslation();
  const { data: unreadStatus } = useQuery(queries.inquiryUnreadStatus());
  const hasUnreadInquiry = Boolean(unreadStatus?.hasUnread);
  const { mutate: mutateLogout } = useMutation({
    mutationKey: ['logout'],
    meta: trackAction('logout_completed', {}),
    mutationFn: postLogout,
    onSuccess: () => {
      window.gtag?.('set', { user_id: null });
      syncPostHogMember(null);
      // 로그아웃한 기기에는 계정 언어를 남기지 않는다
      accountLocaleStorage.remove();
      window.location.reload();
    },
    onError: () => {
      toast.error(t('header.profile.logoutFailed'));
    },
  });

  const handleCopyEmail = () => {
    if (!userProfile.email) return;

    copySubscriptionEmail(userProfile.email, 'profile');
    toast.success(t('header.profile.emailCopied'));
  };

  const handleLogoutClick = () => {
    mutateLogout();
  };

  if (!userProfile) return null;

  return (
    <Container>
      <Profile>
        <ProfileImg
          src={userProfile.profileImageUrl ?? ''}
          alt="profile"
          width={36}
          height={36}
        />
        <ProfileName>{userProfile.nickname}</ProfileName>
      </Profile>

      <Divider />

      <EmailWrapper>
        <EmailTitleWrapper>
          <StyledMailIcon />
          <EmailTitle>{t('header.profile.emailTitle')}</EmailTitle>
        </EmailTitleWrapper>
        <ProfileEmail type="button" onClick={handleCopyEmail}>
          <EmailText>{userProfile.email}</EmailText>
          <CopyIcon width={16} height={16} />
        </ProfileEmail>
      </EmailWrapper>

      <Divider />

      <MyPageButton to="/my/profile" onClick={onClose}>
        {t('header.profile.myInfo')}
      </MyPageButton>

      <MyPageButton
        to="/my/reading-activity"
        onClick={() => {
          trackEvent({
            category: 'ReadingActivity',
            action: '읽기 활동 진입',
            label: '프로필 메뉴',
          });
          onClose?.();
        }}
      >
        {t('header.profile.readingActivity')}
      </MyPageButton>

      <MyPageButton to="/my/newsletters" onClick={onClose}>
        {t('header.profile.subscribedNewsletters')}
      </MyPageButton>

      <MyPageButton to="/my/rewards" onClick={onClose}>
        {t('header.profile.giftBox')}
      </MyPageButton>

      {isWebView() && (
        <MyPageButton to="/my/notification" onClick={onClose}>
          {t('header.profile.notificationSettings')}
        </MyPageButton>
      )}

      <MyPageButton
        to="/support"
        aria-label={
          hasUnreadInquiry ? t('header.profile.supportUnread') : undefined
        }
        onClick={onClose}
      >
        <SupportLabel>
          {t('header.profile.support')}
          {hasUnreadInquiry && <UnreadDot />}
        </SupportLabel>
      </MyPageButton>

      <LogoutButton type="button" onClick={handleLogoutClick}>
        <LogoutIcon width={16} height={16} />
        {t('header.profile.logout')}
      </LogoutButton>
    </Container>
  );
};

export default ProfileDetail;

const Container = styled.div`
  display: flex;
  gap: 16px;
  flex-direction: column;
`;

const Profile = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const ProfileImg = styled(ImageWithFallback)`
  width: 34px;
  height: 34px;
  border-radius: 50%;
`;

const Divider = styled.div`
  width: 100%;
  height: 1px;
  margin: 4px 0;

  background-color: ${({ theme }) => theme.colors.dividers};
`;

const ProfileName = styled.div`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const EmailWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const EmailTitleWrapper = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;

  text-align: center;
`;

const StyledMailIcon = styled(MailIcon)`
  width: 14px;
  height: 14px;

  color: ${({ theme }) => theme.colors.textSecondary};
`;

const EmailTitle = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const ProfileEmail = styled.button`
  padding: 4px 8px;
  border-radius: 8px;

  display: flex;
  gap: 4px;
  align-items: center;

  background: ${({ theme }) => theme.colors.dividers};

  &:hover {
    background: ${({ theme }) => theme.colors.stroke};
    transition: all 0.2s ease-in-out;
  }
`;

const EmailText = styled.div`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const MyPageButton = styled(Link)`
  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  text-decoration: none;

  &:hover {
    text-decoration: underline;
    transition: all 0.2s ease-in-out;
  }
`;

/* 안읽음 점이 글자 위에 겹치지 않도록 점이 놓일 자리를 오른쪽에 비워 둔다. */
const SupportLabel = styled.span`
  position: relative;
  padding-right: 8px;
`;

const LogoutButton = styled.button`
  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t5Regular};

  &:hover {
    text-decoration: underline;
    transition: all 0.2s ease-in-out;
  }
`;
