import { theme } from '@bombom/shared/theme';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { trackRankingMenuClick } from '@/libs/googleAnalytics/rankingAnalytics';
import { scaleByReducedFontScale } from '@/libs/webview/appFontScale';
import type { Nav } from '@/types/nav';
import type { Device } from '@bombom/shared/ui-web';
import CompassLineIcon from '#/assets/svg/compass-line.svg';
import CompassIcon from '#/assets/svg/compass.svg';
import RankingLineIcon from '#/assets/svg/leaderboard-line.svg';
import RankingIcon from '#/assets/svg/leaderboard.svg';
import MailLineIcon from '#/assets/svg/mail-line.svg';
import MailIcon from '#/assets/svg/mail.svg';
import PenIcon from '#/assets/svg/pen.svg';
import StorageLineIcon from '#/assets/svg/storage-line.svg';
import StorageIcon from '#/assets/svg/storage.svg';
import ChallengeLineIcon from '#/assets/svg/trophy-line.svg';
import ChallengeIcon from '#/assets/svg/trophy.svg';

// 랭킹이 열리기 전까지 메뉴에 붙이는 예고 표시. 두 언어에서 같은 글자를 쓴다.
const SOON_LABEL = 'SOON';

// 모바일 하단 탭에 보이는 메뉴 순서. 선택 pill이 이 순서의 칸 위치로 미끄러져 이동한다.
const MOBILE_NAV_ORDER: Nav[] = [
  'today',
  'storage',
  'ranking',
  'challenge',
  'recommend',
];

interface HeaderNavButtonsProps {
  activeNav: Nav;
  device: Device;
}

const HeaderNavButtons = ({ activeNav, device }: HeaderNavButtonsProps) => {
  const { t } = useTranslation();
  const isPC = device === 'pc';

  // 모바일 하단 탭은 떠 있는 반투명 바에 맞춰 가는 선 아이콘을 쓴다.
  const TodayIcon = isPC ? MailIcon : MailLineIcon;
  const StorageNavIcon = isPC ? StorageIcon : StorageLineIcon;
  const RankingNavIcon = isPC ? RankingIcon : RankingLineIcon;
  const ChallengeNavIcon = isPC ? ChallengeIcon : ChallengeLineIcon;
  const RecommendIcon = isPC ? CompassIcon : CompassLineIcon;

  const handleRankingClick = () => trackRankingMenuClick(device);

  // PC는 주황 배경 위 흰 아이콘, 모바일 하단 탭은 연한 주황 pill 위 주황 아이콘을 쓴다.
  const getIconColor = (isActive: boolean) => {
    if (!isActive) return theme.colors.textPrimary;
    return isPC ? theme.colors.white : theme.colors.primaryBomBom;
  };

  const activeIndex = MOBILE_NAV_ORDER.indexOf(activeNav);

  return (
    <>
      {!isPC && (
        <ActiveIndicator
          aria-hidden
          index={Math.max(activeIndex, 0)}
          count={MOBILE_NAV_ORDER.length}
          visible={activeIndex >= 0}
        />
      )}
      <NavButton
        active={activeNav === 'today'}
        isPC={isPC}
        to="/today"
        className="nav-link"
      >
        <TodayIcon
          width={24}
          height={24}
          color={getIconColor(activeNav === 'today')}
        />
        <NavLabel isPC={isPC}>{t('header.nav.today')}</NavLabel>
      </NavButton>
      <NavButton
        active={activeNav === 'storage'}
        isPC={isPC}
        to="/storage"
        className="nav-link"
      >
        <StorageNavIcon
          width={24}
          height={24}
          color={getIconColor(activeNav === 'storage')}
        />
        <NavLabel isPC={isPC}>{t('header.nav.storage')}</NavLabel>
      </NavButton>
      <NavButton
        active={activeNav === 'ranking'}
        isPC={isPC}
        to="/ranking"
        className="nav-link"
        onClick={handleRankingClick}
      >
        <IconWrapper>
          <RankingNavIcon
            width={24}
            height={24}
            color={getIconColor(activeNav === 'ranking')}
          />
          {!isPC && (
            <SoonBadge active={activeNav === 'ranking'} isPC={isPC}>
              {SOON_LABEL}
            </SoonBadge>
          )}
        </IconWrapper>
        <NavLabel isPC={isPC}>{t('header.nav.ranking')}</NavLabel>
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
        <ChallengeNavIcon
          width={24}
          height={24}
          color={getIconColor(activeNav === 'challenge')}
        />
        <NavLabel isPC={isPC}>{t('header.nav.challenge')}</NavLabel>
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
            color={getIconColor(activeNav === 'blog')}
          />
          <NavLabel isPC={isPC}>{t('header.nav.blog')}</NavLabel>
        </NavButton>
      )}
      <NavButton
        active={activeNav === 'recommend'}
        isPC={isPC}
        to="/"
        className="nav-link"
      >
        <RecommendIcon
          width={24}
          height={24}
          color={getIconColor(activeNav === 'recommend')}
        />
        <NavLabel isPC={isPC}>{t('header.nav.recommend')}</NavLabel>
      </NavButton>
    </>
  );
};

export default HeaderNavButtons;

const NavButton = styled(Link, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'isPC',
})<{ active?: boolean; isPC: boolean }>`
  position: relative;
  height: 100%;

  /* 모바일은 ActiveIndicator가 같은 칸 폭을 가정하므로 긴 라벨이 칸을 늘리지 않게 한다. */
  min-width: ${({ isPC }) => !isPC && 0};
  padding: ${({ isPC }) => (isPC ? '10px 12px' : '0 4px')};
  border-radius: ${({ isPC }) => (isPC ? '12px' : '24px')};

  display: flex;
  gap: ${({ isPC }) => (isPC ? '4px' : '0')};
  flex: ${({ isPC }) => !isPC && '1'};
  flex-direction: ${({ isPC }) => (isPC ? 'row' : 'column')};
  align-items: center;
  justify-content: center;

  /* 모바일 선택 배경은 ActiveIndicator가 그린다. */
  background: ${({ active, isPC, theme }) =>
    active && isPC ? theme.colors.primaryBomBom : 'transparent'};
  color: ${({ active, isPC, theme }) => {
    if (!active) return theme.colors.textPrimary;
    return isPC ? theme.colors.white : theme.colors.primaryBomBom;
  }};
  font: ${({ active, isPC, theme }) => {
    if (isPC) return theme.fonts.t5Regular;
    return active ? theme.fonts.t1SemiBold : theme.fonts.t1Regular;
  }};

  -webkit-tap-highlight-color: transparent;

  text-shadow: ${({ active, isPC }) =>
    active || !isPC ? 'none' : '0 1px 2px rgba(0, 0, 0, 0.1)'};
  transition:
    background-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;

  svg {
    flex-shrink: 0;

    /* 모바일 선 아이콘은 선택된 탭만 선을 조금 굵게 한다. PC 면 아이콘에는 stroke가 없어 영향이 없다. */
    stroke-width: ${({ active, isPC }) => !isPC && (active ? 2 : 1.6)};
  }

  &:hover {
    background: ${({ active, isPC, theme }) => {
      if (!isPC) return undefined;
      return active ? theme.colors.primaryBomBom : theme.colors.dividers;
    }};
    transform: ${({ isPC }) => isPC && 'translateY(-1px)'};
  }

  &:active {
    transform: ${({ isPC }) => !isPC && 'scale(0.94)'};
  }
`;

/*
 * 모바일 하단 탭의 선택 배경. 바(BottomNavWrapper)의 padding 4px 안쪽을 메뉴 수로 나눈 칸 폭을 갖고,
 * 선택한 칸으로 transform만 바꿔 이전 메뉴에서 새 메뉴로 미끄러지듯 이동한다.
 */
const ActiveIndicator = styled.span<{
  index: number;
  count: number;
  visible: boolean;
}>`
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 4px;
  width: ${({ count }) => `calc((100% - 8px) / ${count})`};
  border-radius: 24px;

  background: ${({ theme }) => theme.colors.primaryInfo};

  opacity: ${({ visible }) => (visible ? 1 : 0)};
  transform: ${({ index }) => `translateX(${index * 100}%)`};
  transition:
    transform 0.4s cubic-bezier(0.34, 1.25, 0.64, 1),
    opacity 0.2s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

/*
 * 하단 탭은 높이와 칸 폭이 고정이라 라벨을 본문보다 낮은 상한까지만 키운다.
 * 앱이 OS 글자 배율을 넣으면 libs/webview/appFontScale.ts가 줄일 비율을 넣고, scaleByReducedFontScale이 그 값을 곱한다.
 * font 토큰에는 비율을 곱할 수 없어 t1Regular의 크기와 줄 높이를 직접 적는다.
 * zoom은 Android WebView에서 줄 높이를 줄이지 못해 쓰지 않는다.
 */
const NavLabel = styled.p<{ isPC: boolean }>`
  overflow: hidden;
  max-width: 100%;

  font-size: ${({ isPC }) =>
    isPC ? 'inherit' : scaleByReducedFontScale('0.625rem')};
  line-height: ${({ isPC }) =>
    isPC ? 'inherit' : scaleByReducedFontScale('0.875rem')};
  white-space: nowrap;

  text-overflow: ellipsis;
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
    ${({ active, isPC, theme }) => {
      if (!active) return theme.colors.white;
      return isPC ? theme.colors.primaryBomBom : theme.colors.primaryInfo;
    }};
  border-radius: 8px;

  background: ${({ active, isPC, theme }) =>
    active && isPC ? theme.colors.white : theme.colors.primaryBomBom};
  color: ${({ active, isPC, theme }) =>
    active && isPC ? theme.colors.primaryDark : theme.colors.white};
  font: ${({ theme }) => theme.fonts.t1Bold};
  white-space: nowrap;

  text-shadow: none;
`;
