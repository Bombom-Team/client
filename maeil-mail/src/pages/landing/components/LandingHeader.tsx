import { ServiceSwitcher, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import HeaderLogo from '@/components/Header/HeaderLogo';
import type { Device } from '@bombom/shared/ui-web';

const BOMBOM_SERVICE_URL = 'https://bombom.news';

const LandingHeader = () => {
  const device = useDevice();

  return (
    <Container device={device}>
      {device === 'pc' && (
        <ServiceSwitcherRow>
          <HeaderWrapper>
            <ServiceSwitcher activeService="maeil-mail" />
          </HeaderWrapper>
        </ServiceSwitcherRow>
      )}
      <HeaderRow device={device}>
        <HeaderWrapper>
          <HeaderLogo />
          {device !== 'pc' && (
            <GoToService device={device} href={BOMBOM_SERVICE_URL}>
              봄봄으로 이동
            </GoToService>
          )}
        </HeaderWrapper>
      </HeaderRow>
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
    device === 'pc'
      ? `calc(${theme.heights.headerPC} + 40px)`
      : `calc(${theme.heights.headerMobile} + ${theme.safeArea.top})`};
  padding-top: ${({ theme, device }) =>
    device === 'pc' ? 0 : theme.safeArea.top};

  display: flex;
  flex-direction: column;
  align-items: stretch;

  background: rgb(249 248 248 / 60%);

  backdrop-filter: blur(10px);

  transform: translateX(-50%);
`;

const ServiceSwitcherRow = styled.div`
  height: 36px;
  padding: 0 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  align-items: center;
  justify-content: center;
`;

const HeaderRow = styled.div<{ device: Device }>`
  padding: ${({ device }) => (device === 'pc' ? '8px 16px' : '8px 12px')};

  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
`;

const HeaderWrapper = styled.div`
  width: 100%;
  max-width: 1280px;

  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const GoToService = styled.a<{ device: Device }>`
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
  text-decoration: none;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: ${({ theme }) => theme.colors.primaryDark};
  }
`;
