import styled from '@emotion/styled';
import HeaderLogo from './HeaderLogo';
import LoginButton from './LoginButton';
import { useAuth } from '@/contexts/AuthContext';

// 공지사항·고객센터는 하단 탭의 마이페이지 메뉴 화면으로 옮겼다.
const MobileMainHeader = () => {
  const { userProfile } = useAuth();

  return (
    <Container>
      <MainRow>
        <HeaderLogo />
        {!userProfile && (
          <LoginButtonWrapper>
            <LoginButton />
          </LoginButtonWrapper>
        )}
      </MainRow>
    </Container>
  );
};

export default MobileMainHeader;

const Container = styled.header`
  position: fixed;
  top: 0;
  right: 0;
  z-index: ${({ theme }) => theme.zIndex.header};
  width: 100%;
  height: ${({ theme }) =>
    `calc(${theme.heights.headerMobile} + ${theme.safeArea.top})`};
  padding-top: ${({ theme }) => theme.safeArea.top};
  box-shadow:
    0 8px 12px -6px rgb(0 0 0 / 10%),
    0 3px 5px -4px rgb(0 0 0 / 10%);

  display: flex;
  flex-direction: column;
  align-items: stretch;

  background: ${({ theme }) => theme.colors.white};
`;

const MainRow = styled.div`
  padding: 0 12px;

  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
`;

const LoginButtonWrapper = styled.div`
  margin-left: 4px;
`;
