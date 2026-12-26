import { Modal, useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import ProfileDetail from './ProfileDetail';
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback';
import UnreadDot from '../UnreadDot/UnreadDot';
import { queries } from '@/apis/queries';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { UserProfile } from '@/types/me';
import type { Device } from '@bombom/shared/ui-web';

interface HeaderProfileProps {
  userProfile: UserProfile;
  device: Device;
}

const HeaderProfile = ({ userProfile, device }: HeaderProfileProps) => {
  const { t } = useTranslation();
  // 고객센터 진입점이 프로필 메뉴로 옮겨 와, 읽지 않은 문의 답변도 프로필에서 알린다.
  const { data: unreadStatus } = useQuery(queries.inquiryUnreadStatus());
  const hasUnreadInquiry = Boolean(unreadStatus?.hasUnread);
  const {
    modalRef: profileModalRef,
    openModal: openProfileModal,
    closeModal: closeProfileModal,
    isOpen,
  } = useModal({ scrollLock: false });

  if (!userProfile) return null;

  return (
    <Container>
      <HeaderProfileWrapper
        type="button"
        aria-label={
          hasUnreadInquiry ? t('header.profile.menuUnread') : undefined
        }
        onClick={() => {
          trackPostHogEvent('profile_menu_opened', {});
          openProfileModal();
        }}
      >
        <ProfileInfo>
          <ProfileImageWrapper>
            <ProfileImg
              src={userProfile.profileImageUrl ?? ''}
              alt="profile"
              width={32}
              height={32}
            />
            {hasUnreadInquiry && <UnreadDot />}
          </ProfileImageWrapper>
          {device !== 'mobile' && (
            <ProfileName>{userProfile.nickname}</ProfileName>
          )}
        </ProfileInfo>
      </HeaderProfileWrapper>
      {userProfile && (
        <Modal
          trackingName="profile"
          modalRef={profileModalRef}
          closeModal={closeProfileModal}
          isOpen={isOpen}
          position="dropdown"
          showCloseButton={false}
          showBackdrop={false}
        >
          <ProfileDetail
            userProfile={userProfile}
            onClose={closeProfileModal}
          />
        </Modal>
      )}
    </Container>
  );
};

export default HeaderProfile;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
`;

const HeaderProfileWrapper = styled.button`
  padding: 8px 12px;
  border-radius: 12px;

  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: flex-end;

  background: ${({ theme }) => theme.colors.white};
`;

const ProfileImageWrapper = styled.span`
  position: relative;

  display: inline-flex;

  line-height: 0;
`;

const ProfileImg = styled(ImageWithFallback)`
  width: 34px;
  height: 34px;
  border-radius: 50%;
`;

const ProfileInfo = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: center;
`;

const ProfileName = styled.div`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;
