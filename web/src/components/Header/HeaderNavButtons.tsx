import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import UnreadDot from '../UnreadDot/UnreadDot';
import { useSlidingIndicator } from '@/hooks/useSlidingIndicator';
import { trackRankingMenuClick } from '@/libs/googleAnalytics/rankingAnalytics';
import { scaleByReducedFontScale } from '@/libs/webview/appFontScale';
import type { Nav } from '@/types/nav';
import type { Device } from '@bombom/shared/ui-web';
import CompassIcon from '#/assets/svg/compass-line.svg';
import RankingIcon from '#/assets/svg/leaderboard-line.svg';
import MailIcon from '#/assets/svg/mail-line.svg';
import PenIcon from '#/assets/svg/pen-line.svg';
import PersonIcon from '#/assets/svg/person-line.svg';
import StorageIcon from '#/assets/svg/storage-line.svg';
import ChallengeIcon from '#/assets/svg/trophy-line.svg';

// 랭킹이 열리기 전까지 메뉴에 붙이는 예고 표시. 두 언어에서 같은 글자를 쓴다.
const SOON_LABEL = 'SOON';

type NavKey = Exclude<Nav, null>;

interface HeaderNavButtonsProps {
  activeNav: Nav;
  device: Device;
  // 모바일 하단 탭의 마이페이지에 읽지 않은 문의 답변을 표시한다
  hasUnreadInquiry?: boolean;
}

const HeaderNavButtons = ({
  activeNav,
  device,
  hasUnreadInquiry = false,
}: HeaderNavButtonsProps) => {
  const { t } = useTranslation();
  const isPC = device === 'pc';
  const iconSize = isPC ? 20 : 24;
  const { rect, registerItem } = useSlidingIndicator<NavKey>(activeNav);

  const handleRankingClick = () => trackRankingMenuClick(device);

  return (
    <>
      {rect && (
        <ActiveIndicator
          aria-hidden
          isPC={isPC}
          style={{
            width: rect.width,
            height: rect.height,
            transform: `translate(${rect.left}px, ${rect.top}px)`,
          }}
        />
      )}
      <NavButton
        ref={registerItem('today')}
        active={activeNav === 'today'}
        isPC={isPC}
        to="/today"
        className="nav-link"
      >
        <MailIcon width={iconSize} height={iconSize} />
        <NavLabel isPC={isPC}>{t('header.nav.today')}</NavLabel>
      </NavButton>
      <NavButton
        ref={registerItem('storage')}
        active={activeNav === 'storage'}
        isPC={isPC}
        to="/storage"
        className="nav-link"
      >
        <StorageIcon width={iconSize} height={iconSize} />
        <NavLabel isPC={isPC}>{t('header.nav.storage')}</NavLabel>
      </NavButton>
      <NavButton
        ref={registerItem('ranking')}
        active={activeNav === 'ranking'}
        isPC={isPC}
        to="/ranking"
        className="nav-link"
        onClick={handleRankingClick}
      >
        <IconWrapper>
          <RankingIcon width={iconSize} height={iconSize} />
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
        ref={registerItem('challenge')}
        active={activeNav === 'challenge'}
        isPC={isPC}
        to="/challenge"
        className="nav-link"
      >
        <ChallengeIcon width={iconSize} height={iconSize} />
        <NavLabel isPC={isPC}>{t('header.nav.challenge')}</NavLabel>
      </NavButton>
      {isPC && (
        <NavButton
          ref={registerItem('blog')}
          active={activeNav === 'blog'}
          isPC={isPC}
          to="/blog"
          className="nav-link"
        >
          <PenIcon width={iconSize} height={iconSize} />
          <NavLabel isPC={isPC}>{t('header.nav.blog')}</NavLabel>
        </NavButton>
      )}
      <NavButton
        ref={registerItem('recommend')}
        active={activeNav === 'recommend'}
        isPC={isPC}
        to="/"
        className="nav-link"
      >
        <CompassIcon width={iconSize} height={iconSize} />
        <NavLabel isPC={isPC}>{t('header.nav.recommend')}</NavLabel>
      </NavButton>
      {/* PC는 헤더 프로필 메뉴로 마이페이지에 들어간다 */}
      {!isPC && (
        <NavButton
          ref={registerItem('my')}
          active={activeNav === 'my'}
          isPC={isPC}
          to="/my"
          className="nav-link"
          aria-label={
            hasUnreadInquiry
              ? `${t('header.nav.my')}, ${t('my.hub.unreadInquiry')}`
              : undefined
          }
        >
          <IconWrapper>
            <PersonIcon width={iconSize} height={iconSize} />
            {hasUnreadInquiry && <UnreadDot />}
          </IconWrapper>
          <NavLabel isPC={isPC}>{t('header.nav.my')}</NavLabel>
        </NavButton>
      )}
    </>
  );
};

export default HeaderNavButtons;

const NavButton = styled(Link, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'isPC',
})<{ active?: boolean; isPC: boolean }>`
  position: relative;
  height: 100%;

  /* 모바일 하단 탭은 칸 폭을 같게 유지하고, 넘치는 라벨은 NavLabel에서 자른다. */
  min-width: ${({ isPC }) => !isPC && 0};
  padding: ${({ isPC }) => (isPC ? '8px 12px' : '0 4px')};
  border-radius: ${({ isPC }) => (isPC ? '12px' : '24px')};

  display: flex;
  gap: ${({ isPC }) => (isPC ? '4px' : '0')};
  flex: ${({ isPC }) => !isPC && '1'};
  flex-direction: ${({ isPC }) => (isPC ? 'row' : 'column')};
  align-items: center;
  justify-content: center;

  /* 선택 배경은 ActiveIndicator가 그리고, 아이콘은 currentColor로 글자색을 따른다. */
  color: ${({ active, theme }) =>
    active ? theme.colors.primaryBomBom : theme.colors.textPrimary};

  /* PC는 메뉴 폭이 글자 폭을 따르므로 굵기를 바꾸면 옆 메뉴가 밀린다. 굵기는 칸 폭이 고정인 모바일에서만 바꾼다. */
  font: ${({ active, isPC, theme }) => {
    if (isPC) return theme.fonts.t5Regular;
    return active ? theme.fonts.t1SemiBold : theme.fonts.t1Regular;
  }};

  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;

  svg {
    flex-shrink: 0;

    /* 선택된 메뉴만 선 아이콘을 조금 굵게 한다. */
    stroke-width: ${({ active }) => (active ? 2 : 1.6)};
  }

  &:hover {
    background: ${({ active, isPC, theme }) =>
      isPC && !active && theme.colors.dividers};
  }

  &:active {
    transform: scale(0.96);
  }
`;

/*
 * 선택된 메뉴 뒤에 깔리는 배경. useSlidingIndicator가 잰 위치로 transform만 바꿔
 * 이전 메뉴에서 새 메뉴로 미끄러지듯 이동한다. 메뉴와 같은 positioned 부모 안에 있어야 한다.
 * 측정값은 매번 달라지는 값이라 inline style로 넘긴다.
 */
const ActiveIndicator = styled.span<{ isPC: boolean }>`
  position: absolute;
  top: 0;
  left: 0;
  border-radius: ${({ isPC }) => (isPC ? '12px' : '24px')};

  background: ${({ theme }) => theme.colors.primaryInfo};

  transition:
    transform 0.4s cubic-bezier(0.34, 1.25, 0.64, 1),
    width 0.4s cubic-bezier(0.34, 1.25, 0.64, 1);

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
    ${({ active, theme }) =>
      active ? theme.colors.primaryInfo : theme.colors.white};
  border-radius: 8px;

  background: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t1Bold};
  white-space: nowrap;

  text-shadow: none;
`;
