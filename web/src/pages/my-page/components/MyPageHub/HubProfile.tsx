import { myPageQueries } from '@bombom/shared/apis/mypage';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ChevronRight, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MY_PAGE_ICON_STROKE_WIDTH } from '../../constants/icon';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { UserProfile } from '@/types/me';

const AVATAR_SIZE = 56;

interface HubProfileProps {
  userProfile: UserProfile;
}

const HubProfile = ({ userProfile }: HubProfileProps) => {
  const { t } = useTranslation();
  const { data: joinDays } = useQuery(myPageQueries.getMemberJoinDays());

  const handleMyInfoClick = () => {
    trackPostHogEvent('navigation_clicked', {
      section: 'profile',
      location: 'menu',
      trigger: 'link',
    });
  };

  return (
    <Container>
      {userProfile.profileImageUrl ? (
        <AvatarImage
          src={userProfile.profileImageUrl}
          alt=""
          width={AVATAR_SIZE}
          height={AVATAR_SIZE}
        />
      ) : (
        <AvatarPlaceholder aria-hidden>
          <User size={28} strokeWidth={MY_PAGE_ICON_STROKE_WIDTH} />
        </AvatarPlaceholder>
      )}

      <NameWrapper>
        <Nickname>{userProfile.nickname}</Nickname>
        {joinDays && (
          <JoinDays>
            {t('my.activity.daysTogether', {
              days: joinDays.daysSinceJoined,
            })}
          </JoinDays>
        )}
      </NameWrapper>

      <MyInfoLink to="/my/profile" onClick={handleMyInfoClick}>
        {t('my.tabs.profile')}
        <ChevronRight
          size={16}
          strokeWidth={MY_PAGE_ICON_STROKE_WIDTH}
          aria-hidden
        />
      </MyInfoLink>
    </Container>
  );
};

export default HubProfile;

const Container = styled.div`
  display: flex;
  gap: 16px;
  align-items: center;
`;

const AvatarImage = styled(ImageWithFallback)`
  width: ${AVATAR_SIZE}px;
  height: ${AVATAR_SIZE}px;
  border-radius: 50%;

  flex-shrink: 0;

  object-fit: cover;
`;

const AvatarPlaceholder = styled.span`
  width: ${AVATAR_SIZE}px;
  height: ${AVATAR_SIZE}px;
  border-radius: 50%;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryLight};
  color: ${({ theme }) => theme.colors.primaryDark};
`;

const NameWrapper = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px;
  flex: 1;
  flex-direction: column;
`;

const Nickname = styled.p`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t9Bold};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const JoinDays = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;

const MyInfoLink = styled(Link)`
  padding: 8px 0 8px 8px;

  display: flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  text-decoration: none;
`;
