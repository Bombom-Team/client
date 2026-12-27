import styled from '@emotion/styled';
import { Link, useRouterState } from '@tanstack/react-router';
import {
  FiActivity,
  FiBarChart2,
  FiExternalLink,
  FiBell,
  FiCalendar,
  FiCode,
  FiDatabase,
  FiEdit,
  FiFlag,
  FiGift,
  FiGitPullRequest,
  FiHelpCircle,
  FiHome,
  FiInbox,
  FiMail,
  FiMessageSquare,
  FiUsers,
} from 'react-icons/fi';

export const Sidebar = () => {
  const router = useRouterState();
  const currentPath = router.location.pathname;
  const isProductionAdmin = window.location.hostname === 'admin.bombom.news';
  const showMonitoring = isProductionAdmin || import.meta.env.DEV;
  const monitoringUrl = isProductionAdmin
    ? '/monitoring/'
    : 'https://admin.bombom.news/monitoring/';

  return (
    <SidebarContainer>
      <Logo>
        <LogoText>BomBom Admin</LogoText>
      </Logo>
      <Nav>
        <NavItem to="/" $isActive={currentPath === '/'}>
          <FiHome />
          <span>대시보드</span>
        </NavItem>
        {showMonitoring && (
          <ExternalNavItem
            $isActive={false}
            href={monitoringUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="모니터링 (새 탭에서 열기)"
          >
            <FiActivity />
            <span>모니터링</span>
            <FiExternalLink aria-hidden="true" />
          </ExternalNavItem>
        )}
        <NavItem
          to="/notifications"
          $isActive={currentPath.startsWith('/notifications')}
        >
          <FiBarChart2 />
          <span>알림 현황</span>
        </NavItem>
        <NavItem to="/members" $isActive={currentPath.startsWith('/members')}>
          <FiUsers />
          <span>멤버 관리</span>
        </NavItem>
        <NavItem to="/bomi" $isActive={currentPath.startsWith('/bomi')}>
          <FiGift />
          <span>봄이 아이템</span>
        </NavItem>
        <NavItem
          to="/challenges"
          $isActive={currentPath.startsWith('/challenges')}
        >
          <FiFlag />
          <span>챌린지</span>
        </NavItem>
        <NavItem to="/notices" $isActive={currentPath.startsWith('/notices')}>
          <FiBell />
          <span>공지사항</span>
        </NavItem>
        <NavItem to="/faqs" $isActive={currentPath.startsWith('/faqs')}>
          <FiHelpCircle />
          <span>FAQ</span>
        </NavItem>
        <NavItem
          to="/inquiries/rooms"
          $isActive={currentPath.startsWith('/inquiries')}
        >
          <FiMessageSquare />
          <span>문의 관리</span>
        </NavItem>
        <NavItem to="/flyway" $isActive={currentPath.startsWith('/flyway')}>
          <FiDatabase />
          <span>Flyway 형상</span>
        </NavItem>
        <NavItem to="/erd" $isActive={currentPath.startsWith('/erd')}>
          <FiDatabase />
          <span>ERD</span>
        </NavItem>
        <NavItem
          to="/newsletters"
          $isActive={currentPath.startsWith('/newsletters')}
        >
          <FiMail />
          <span>뉴스레터 관리</span>
        </NavItem>
        <NavItem
          to="/newsletter-requests"
          $isActive={currentPath.startsWith('/newsletter-requests')}
        >
          <FiInbox />
          <span>뉴스레터 신청</span>
        </NavItem>
        <NavItem to="/blog" $isActive={currentPath.startsWith('/blog')}>
          <FiEdit />
          <span>블로그</span>
        </NavItem>
        <NavItem to="/events" $isActive={currentPath.startsWith('/events')}>
          <FiCalendar />
          <span>이벤트 관리</span>
        </NavItem>
        <NavItem
          to="/resources"
          $isActive={currentPath.startsWith('/resources')}
        >
          <FiCode />
          <span>리소스 관리</span>
        </NavItem>
        <NavItem
          to="/reviewers"
          $isActive={currentPath.startsWith('/reviewers')}
        >
          <FiGitPullRequest />
          <span>리뷰어 관리</span>
        </NavItem>
      </Nav>
      <Footer>© 2025 BomBom. All rights reserved.</Footer>
    </SidebarContainer>
  );
};

const SidebarContainer = styled.aside`
  position: fixed;
  top: 0;
  left: 0;
  width: 256px;
  height: 100vh;
  border-right: 1px solid ${({ theme }) => theme.colors.gray200};

  display: flex;
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.white};
`;

const Logo = styled.div`
  padding: ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};
`;

const LogoText = styled.h1`
  color: ${({ theme }) => theme.colors.primary};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  font-size: ${({ theme }) => theme.fontSize['2xl']};
`;

const Nav = styled.nav`
  min-height: 0;
  padding: ${({ theme }) => theme.spacing.md};

  flex: 1;

  overflow-y: auto;
`;

const NavItem = styled(Link, {
  shouldForwardProp: (prop) => prop !== '$isActive',
})<{ $isActive: boolean }>`
  margin-bottom: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.borderRadius.md};

  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  align-items: center;

  background-color: ${({ theme, $isActive }) =>
    $isActive ? theme.colors.gray50 : 'transparent'};
  color: ${({ theme, $isActive }) =>
    $isActive ? theme.colors.primary : theme.colors.gray700};
  font-weight: ${({ theme, $isActive }) =>
    $isActive ? theme.fontWeight.semibold : theme.fontWeight.normal};

  transition: all 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.gray50};
    color: ${({ theme }) => theme.colors.primary};
  }

  svg {
    font-size: ${({ theme }) => theme.fontSize.xl};
  }
`;

const ExternalNavItem = NavItem.withComponent('a');

const Footer = styled.div`
  padding: ${({ theme }) => theme.spacing.lg};
  border-top: 1px solid ${({ theme }) => theme.colors.gray200};

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;
