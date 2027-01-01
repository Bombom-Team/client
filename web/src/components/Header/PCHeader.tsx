import { ServiceSwitcher, Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import HeaderLogo from './HeaderLogo';
import HeaderNavButtons from './HeaderNavButtons';
import HeaderProfile from './HeaderProfile';
import LoginButton from './LoginButton';
import {
  PC_CONTENT_MAX_WIDTH,
  PC_HORIZONTAL_PADDING,
} from '@/components/PageLayout/PageLayout.constants';
import { useAuth } from '@/contexts/AuthContext';
import type { Nav } from '@/types/nav';
import MegaphoneIcon from '#/assets/svg/megaphone.svg';

interface PCHeaderProps {
  activeNav: Nav;
}

const PCHeader = ({ activeNav }: PCHeaderProps) => {
  const navigate = useNavigate();
  const { userProfile } = useAuth();

  return (
    <HeaderContainer>
      <ServiceSwitcherRow>
        <HeaderInner>
          <ServiceSwitcher activeService="bombom" />
        </HeaderInner>
      </ServiceSwitcherRow>
      <HeaderMainRow>
        <HeaderInner>
          <HeaderLogo />
          <NavWrapper>
            <HeaderNavButtons activeNav={activeNav} device="pc" />
          </NavWrapper>

          <UserInfoWrapper>
            <IconButtonGroup>
              <Button
                onClick={() => navigate({ to: '/notice' })}
                variant={'transparent'}
              >
                <MegaphoneIcon width={22} height={24} />
              </Button>
            </IconButtonGroup>
            {userProfile ? (
              <HeaderProfile userProfile={userProfile} device="pc" />
            ) : (
              <LoginButtonWrapper>
                <LoginButton />
              </LoginButtonWrapper>
            )}
          </UserInfoWrapper>
        </HeaderInner>
      </HeaderMainRow>
    </HeaderContainer>
  );
};

export default PCHeader;

const HeaderContainer = styled.header`
  position: fixed;
  top: 0;
  right: 0;
  z-index: ${({ theme }) => theme.zIndex.header};
  width: 100%;
  height: calc(${({ theme }) => theme.heights.headerPC} + 40px);
  box-shadow:
    0 10px 15px -3px rgb(0 0 0 / 10%),
    0 4px 6px -4px rgb(0 0 0 / 10%);

  display: flex;
  flex-direction: column;
  align-items: stretch;

  background: ${({ theme }) => theme.colors.white};
`;

const ServiceSwitcherRow = styled.div`
  height: 36px;
  padding: 0 ${PC_HORIZONTAL_PADDING}px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  align-items: center;
  justify-content: center;
`;

const HeaderMainRow = styled.div`
  padding: 8px ${PC_HORIZONTAL_PADDING}px;

  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
`;

const HeaderInner = styled.div`
  width: 100%;
  max-width: ${PC_CONTENT_MAX_WIDTH}px;

  display: flex;
  align-items: center;
  justify-content: space-between;
`;

// 선택 배경(HeaderNavButtons의 ActiveIndicator)이 메뉴 위치를 기준으로 이동하도록 positioned 부모로 둔다.
const NavWrapper = styled.nav`
  position: relative;
  padding: 4px;
  border-radius: 14px;

  display: flex;
  gap: 8px;
  align-items: center;

  background: ${({ theme }) => theme.colors.white};
`;

const UserInfoWrapper = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: flex-end;
`;

const IconButtonGroup = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;

const LoginButtonWrapper = styled.div`
  margin-left: 8px;
`;
