import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { trackRankingMenuClick } from '@/libs/googleAnalytics/rankingAnalytics';
import { scaleByReducedFontScale } from '@/libs/webview/appFontScale';
import type { Nav } from '@/types/nav';
import type { Device } from '@bombom/shared/ui-web';
import CompassIcon from '#/assets/svg/compass.svg';
import RankingIcon from '#/assets/svg/leaderboard.svg';
import MailIcon from '#/assets/svg/mail.svg';
import PenIcon from '#/assets/svg/pen.svg';
import StorageIcon from '#/assets/svg/storage.svg';
import ChallengeIcon from '#/assets/svg/trophy.svg';

const NAV_LABEL = {
  today: '투데이',
  storage: '보관함',
  ranking: '랭킹',
  challenge: '챌린지',
  blog: '블로그',
  recommend: '둘러보기',
} as const;

// 랭킹이 열리기 전까지 메뉴에 붙이는 예고 표시. 두 언어에서 같은 글자를 쓴다.
const SOON_LABEL = 'SOON';

interface HeaderNavButtonsProps {
  activeNav: Nav;
  device: Device;
}

const HeaderNavButtons = ({ activeNav, device }: HeaderNavButtonsProps) => {
  const isPC = device === 'pc';

  const handleRankingClick = () => trackRankingMenuClick(device);

  return (
    <>
      <NavButton
        active={activeNav === 'today'}
        isPC={isPC}
        to="/today"
        className="nav-link"
      >
        <MailIcon
          width={24}
          height={24}
          color={activeNav === 'today' ? 'white' : 'black'}
        />
        <NavLabel isPC={isPC}>{NAV_LABEL.today}</NavLabel>
      </NavButton>
      <NavButton
        active={activeNav === 'storage'}
        isPC={isPC}
        to="/storage"
        className="nav-link"
      >
        <StorageIcon
          width={24}
          height={24}
          color={activeNav === 'storage' ? 'white' : 'black'}
        />
        <NavLabel isPC={isPC}>{NAV_LABEL.storage}</NavLabel>
      </NavButton>
      <NavButton
        active={activeNav === 'ranking'}
        isPC={isPC}
        to="/ranking"
        className="nav-link"
        onClick={handleRankingClick}
      >
        <IconWrapper>
          <RankingIcon
            width={24}
            height={24}
            color={activeNav === 'ranking' ? 'white' : 'black'}
          />
          {!isPC && (
            <SoonBadge active={activeNav === 'ranking'} isPC={isPC}>
              {SOON_LABEL}
            </SoonBadge>
          )}
        </IconWrapper>
        <NavLabel isPC={isPC}>{NAV_LABEL.ranking}</NavLabel>
        {isPC && (
          <SoonBadge active={activeNav === 'ranking'} isPC={isPC}>
            {SOON_LABEL}
          </SoonBadge>
        )}
      </NavButton>
      <NavButton
        active={activeNav === 'challenge'}
        isPC={isPC}
        to="/challenge"
        className="nav-link"
      >
        <ChallengeIcon
          width={24}
          height={24}
          color={activeNav === 'challenge' ? 'white' : 'black'}
        />
        <NavLabel isPC={isPC}>{NAV_LABEL.challenge}</NavLabel>
      </NavButton>
      {isPC && (
        <NavButton
          active={activeNav === 'blog'}
          isPC={isPC}
          to="/blog"
          className="nav-link"
        >
          <PenIcon
            width={20}
            height={20}
            color={activeNav === 'blog' ? 'white' : 'black'}
          />
          <NavLabel isPC={isPC}>{NAV_LABEL.blog}</NavLabel>
        </NavButton>
      )}
      <NavButton
        active={activeNav === 'recommend'}
        isPC={isPC}
        to="/"
        className="nav-link"
      >
        <CompassIcon
          width={24}
          height={24}
          color={activeNav === 'recommend' ? 'white' : 'black'}
        />
        <NavLabel isPC={isPC}>{NAV_LABEL.recommend}</NavLabel>
      </NavButton>
    </>
  );
};

export default HeaderNavButtons;

const NavButton = styled(Link, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'isPC',
})<{ active?: boolean; isPC: boolean }>`
  height: 100%;
  padding: ${({ isPC }) => (isPC ? '10px 12px' : '0 4px')};
  border-radius: 12px;

  display: flex;
  gap: ${({ isPC }) => (isPC ? '4px' : '0')};
  flex: ${({ isPC }) => !isPC && '1'};
  flex-direction: ${({ isPC }) => (isPC ? 'row' : 'column')};
  align-items: center;
  justify-content: center;

  background: ${({ active, theme }) =>
    active ? theme.colors.primaryBomBom : 'transparent'};
  color: ${({ active, theme }) =>
    active ? theme.colors.white : theme.colors.textPrimary};
  font: ${({ isPC, theme }) =>
    isPC ? theme.fonts.t5Regular : theme.fonts.t1Regular};

  text-shadow: ${({ active }) =>
    active ? 'none' : '0 1px 2px rgba(0, 0, 0, 0.1)'};
  transition: all 0.2s ease;

  svg {
    flex-shrink: 0;
  }

  &:hover {
    background: ${({ active, theme }) =>
      active ? theme.colors.primaryBomBom : theme.colors.dividers};
    transform: translateY(-1px);
  }
`;

/*
 * 하단 탭은 높이와 칸 폭이 고정이라 라벨을 본문보다 낮은 상한까지만 키운다.
 * 앱이 OS 글자 배율을 넣으면 libs/webview/appFontScale.ts가 줄일 비율을 넣고, scaleByReducedFontScale이 그 값을 곱한다.
 * font 토큰에는 비율을 곱할 수 없어 t1Regular의 크기와 줄 높이를 직접 적는다.
 * zoom은 Android WebView에서 줄 높이를 줄이지 못해 쓰지 않는다.
 */
const NavLabel = styled.p<{ isPC: boolean }>`
  font-size: ${({ isPC }) =>
    isPC ? 'inherit' : scaleByReducedFontScale('0.625rem')};
  line-height: ${({ isPC }) =>
    isPC ? 'inherit' : scaleByReducedFontScale('0.875rem')};
  white-space: nowrap;
`;

const IconWrapper = styled.span`
  position: relative;

  display: inline-flex;

  line-height: 0;
`;

const SoonBadge = styled.span<{ active: boolean; isPC: boolean }>`
  position: ${({ isPC }) => (isPC ? 'static' : 'absolute')};
  top: -8px;
  left: 16px;
  margin-left: ${({ isPC }) => (isPC ? '4px' : '0')};
  padding: 0 4px;
  border: 2px solid
    ${({ active, theme }) =>
      active ? theme.colors.primaryBomBom : theme.colors.white};
  border-radius: 8px;

  background: ${({ active, theme }) =>
    active ? theme.colors.white : theme.colors.primaryBomBom};
  color: ${({ active, theme }) =>
    active ? theme.colors.primaryDark : theme.colors.white};
  font: ${({ theme }) => theme.fonts.t1Bold};
  white-space: nowrap;

  text-shadow: none;
`;
