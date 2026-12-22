import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import HeaderLogo from '@/components/Header/HeaderLogo';
import LoginButton from '@/components/Header/LoginButton';
import Skeleton from '@/components/Skeleton/Skeleton';
import { useAuth } from '@/contexts/AuthContext';
import type { Device } from '@bombom/shared/ui-web';

const LandingHeader = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const { isLoggedIn, isLoading } = useAuth();

  return (
    <Container device={device}>
      <HeaderWrapper>
        <HeaderLogo />
        {isLoading ? (
          <Skeleton width="100px" height="40px" borderRadius={12} />
        ) : isLoggedIn ? (
          <GoToService device={device} to="/">
            {t('landing.goToService')}
          </GoToService>
        ) : (
          <LoginButton />
        )}
      </HeaderWrapper>
    </Container>
  );
};
export default LandingHeader;

const Container = styled.header<{ device: Device }>`
  position: fixed;
  top: 0;
  left: 50%;
  z-index: ${({ theme }) => theme.zIndex.header};
  width: 100%;
  height: ${({ theme, device }) =>
    device === 'pc' ? theme.heights.headerPC : theme.heights.headerMobile};
  padding: ${({ device }) => (device === 'pc' ? '8px 16px' : '8px 12px')};

  display: flex;
  align-items: center;
  justify-content: center;

  background: rgb(249 248 248 / 60%);

  backdrop-filter: blur(10px);

  transform: translateX(-50%);
`;

const HeaderWrapper = styled.div`
  width: 100%;
  max-width: 1280px;

  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const GoToService = styled(Link)<{ device: Device }>`
  padding: ${({ device }) => (device === 'mobile' ? '8px 12px' : '8px 16px')};
  border: none;
  border-radius: 12px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t5Regular};

  cursor: pointer;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: ${({ theme }) => theme.colors.primaryDark};
  }
`;
