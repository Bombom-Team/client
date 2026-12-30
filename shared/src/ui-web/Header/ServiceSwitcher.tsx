import styled from '@emotion/styled';
import MaeilMailLogo from '../icons/MaeilMailLogo';
import bombomTextLogo from '../assets/bombom-text-logo.avif';

const BOMBOM_URL = 'https://www.bombom.news';
const MAEIL_MAIL_URL = 'https://maeilmail.bombom.news';

export interface ServiceSwitcherProps {
  activeService: 'bombom' | 'maeil-mail';
}

const ServiceSwitcher = ({ activeService }: ServiceSwitcherProps) => {
  const isMaeilMailActive = activeService === 'maeil-mail';

  return (
    <Container>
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
    </Container>
  );
};

export default ServiceSwitcher;

const Container = styled.div`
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
