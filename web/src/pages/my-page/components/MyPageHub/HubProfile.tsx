import { myPageQueries } from '@bombom/shared/apis/mypage';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ChevronRight, Pencil, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MY_PAGE_ICON_STROKE_WIDTH } from '../../constants/icon';
import { queries } from '@/apis/queries';
import BomiAvatar from '@/components/BomiAvatar/BomiAvatar';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { UserProfile } from '@/types/me';

const AVATAR_SIZE = 56;
const BOMI_HEIGHT = 144;
// 봄이 캔버스 비율(300×410)에 맞춘 너비
const BOMI_WIDTH = 104;

interface HubProfileProps {
  userProfile: UserProfile;
}

const HubProfile = ({ userProfile }: HubProfileProps) => {
  const { t } = useTranslation();
  const { data: joinDays } = useQuery(myPageQueries.getMemberJoinDays());
  // 봄이나 아이템 카탈로그를 불러오지 못하면(서버 배포 전 등) 기존 프로필 사진을 보여준다
  const { data: myBomi, isPending: isMyBomiPending } = useQuery(
    queries.myBomi(),
  );
  const { data: catalogItems, isPending: isCatalogPending } = useQuery(
    queries.bomiItems(),
  );
  const bomi = catalogItems && catalogItems.length > 0 ? myBomi : undefined;
  const isBomiLoading = isMyBomiPending || isCatalogPending;

  const handleMyInfoClick = () => {
    trackPostHogEvent('navigation_clicked', {
      section: 'profile',
      location: 'menu',
      trigger: 'link',
    });
  };

  const handleCustomizeClick = () => {
    trackPostHogEvent('navigation_clicked', {
      section: 'bomi',
      location: 'menu',
      trigger: 'link',
    });
  };

  const renderAvatar = () => {
    // 불러오는 동안 봄이 자리를 비워 둬, 사진이 먼저 보였다가 바뀌며 아래 내용이 밀리지 않게 한다
    if (isBomiLoading) return <BomiPlaceholder aria-hidden />;

    if (bomi) {
      return (
        <BomiWrapper>
          <BomiAvatar
            pose={bomi.pose}
            items={bomi.items}
            size={BOMI_HEIGHT}
            isBlinking
          />
        </BomiWrapper>
      );
    }

    if (userProfile.profileImageUrl) {
      return (
        <AvatarImage
          src={userProfile.profileImageUrl}
          alt=""
          width={AVATAR_SIZE}
          height={AVATAR_SIZE}
        />
      );
    }

    return (
      <AvatarPlaceholder aria-hidden>
        <User size={28} strokeWidth={MY_PAGE_ICON_STROKE_WIDTH} />
      </AvatarPlaceholder>
    );
  };

  return (
    <Container>
      {renderAvatar()}

      <InfoWrapper>
        <NameRow>
          <Nickname>{userProfile.nickname}</Nickname>
          <MyInfoLink to="/my/profile" onClick={handleMyInfoClick}>
            {t('my.tabs.profile')}
            <ChevronRight
              size={16}
              strokeWidth={MY_PAGE_ICON_STROKE_WIDTH}
              aria-hidden
            />
          </MyInfoLink>
        </NameRow>

        {joinDays && (
          <JoinDaysBubble>
            {t('my.hub.daysTogether', { days: joinDays.daysSinceJoined })}
          </JoinDaysBubble>
        )}

        {bomi && (
          <CustomizeLink to="/my/bomi" onClick={handleCustomizeClick}>
            <Pencil
              size={14}
              strokeWidth={MY_PAGE_ICON_STROKE_WIDTH}
              aria-hidden
            />
            {t('bomi.customize')}
          </CustomizeLink>
        )}
      </InfoWrapper>
    </Container>
  );
};

export default HubProfile;

const Container = styled.div`
  display: flex;
  gap: 16px;
  align-items: center;
`;

const BomiPlaceholder = styled.div`
  width: ${BOMI_WIDTH}px;
  height: ${BOMI_HEIGHT}px;

  flex-shrink: 0;
`;

const BomiWrapper = styled.div`
  flex-shrink: 0;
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

const InfoWrapper = styled.div`
  min-width: 0;

  display: flex;
  gap: 12px;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
`;

const NameRow = styled.div`
  width: 100%;

  display: flex;
  gap: 8px;
  align-items: center;
`;

const Nickname = styled.p`
  overflow: hidden;

  flex: 1;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t9Bold};
  white-space: nowrap;

  text-overflow: ellipsis;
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

// 왼쪽의 봄이가 말하는 것처럼 왼쪽에 꼬리를 단다
const JoinDaysBubble = styled.p`
  position: relative;
  margin-left: 8px;
  padding: 8px 16px;
  border-radius: 20px;

  background-color: ${({ theme }) => theme.colors.primaryInfo};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5SemiBold};

  &::before {
    position: absolute;
    top: 50%;
    left: -8px;
    border-top: 8px solid transparent;
    border-right: 12px solid ${({ theme }) => theme.colors.primaryInfo};
    border-bottom: 8px solid transparent;

    content: '';

    transform: translateY(-50%);
  }
`;

const CustomizeLink = styled(Link)`
  padding: 4px 0;

  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.primaryDark};
  font: ${({ theme }) => theme.fonts.t5Bold};

  text-decoration: none;
`;
