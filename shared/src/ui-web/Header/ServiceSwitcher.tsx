import styled from '@emotion/styled';
import MaeilMailLogo from '../icons/MaeilMailLogo';
import bombomTextLogo from '../assets/bombom-text-logo.avif';

const BOMBOM_URL = 'https://www.bombom.news';
const MAEIL_MAIL_URL = 'https://maeilmail.bombom.news';

export interface ServiceSwitcherProps {
  activeService: 'bombom' | 'maeil-mail';
  /** 아래 헤더 본문의 최대 폭(px). 서비스 로고의 시작 위치를 헤더 로고에 맞춘다 */
  contentMaxWidth?: number;
}

const ServiceSwitcher = ({
  activeService,
  contentMaxWidth = 1280,
}: ServiceSwitcherProps) => {
  const isMaeilMailActive = activeService === 'maeil-mail';

  return (
    <Container>
      <Inner contentMaxWidth={contentMaxWidth}>
        <ServiceLink href={BOMBOM_URL} isActive={!isMaeilMailActive}>
          <img
            src={bombomTextLogo}
            alt="봄봄"
            style={{ height: 16, width: 'auto' }}
          />
        </ServiceLink>
        <Divider />
        <ServiceLink href={MAEIL_MAIL_URL} isActive={isMaeilMailActive}>
          <MaeilMailLogo width="auto" height={18} />
        </ServiceLink>
      </Inner>
    </Container>
  );
};

export default ServiceSwitcher;

const Container = styled.div`
  width: 100%;
  height: 36px;
  padding: 0 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  align-items: center;
  justify-content: center;
`;

const Inner = styled.div<{ contentMaxWidth: number }>`
  width: 100%;
  max-width: ${({ contentMaxWidth }) => contentMaxWidth}px;

  display: flex;
  gap: 12px;
  align-items: center;
`;

const ServiceLink = styled.a<{ isActive: boolean }>`
  display: flex;
  align-items: center;

  opacity: ${({ isActive }) => (isActive ? 1 : 0.7)};
  transition: opacity 0.15s ease;

  &:hover {
    opacity: 1;
  }
`;

const Divider = styled.span`
  width: 1px;
  height: 12px;

  background: ${({ theme }) => theme.colors.stroke};
`;
