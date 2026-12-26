import { theme } from '@bombom/shared/theme';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import MailIcon from '#/assets/svg/mail-line.svg';

type StorageTab = 'today' | 'all';

const TABS = [
  { key: 'today', path: '/today' },
  { key: 'all', path: '/storage' },
] as const;

interface StorageHeaderProps {
  activeTab: StorageTab;
}

// 투데이(/today)와 전체(/storage)는 주소가 다른 화면이지만 보관함 하나의 두 탭으로 보여 준다
const StorageHeader = ({ activeTab }: StorageHeaderProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';

  return (
    <Container>
      {isPC && (
        <TitleWrapper>
          <TitleIconBox>
            <MailIcon width={16} height={16} color={theme.colors.white} />
          </TitleIconBox>
          <Title>{t('storage.title')}</Title>
        </TitleWrapper>
      )}
      <TabNav aria-label={t('storage.tabs.label')}>
        {TABS.map(({ key, path }) => {
          const isActive = key === activeTab;

          return (
            <TabLink
              key={key}
              to={path}
              isActive={isActive}
              aria-current={isActive ? 'page' : undefined}
            >
              {t(`storage.tabs.${key}`)}
            </TabLink>
          );
        })}
      </TabNav>
    </Container>
  );
};

export default StorageHeader;

const Container = styled.div`
  width: 100%;

  display: flex;
  gap: 16px;
  flex-direction: column;
`;

const TitleWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const TitleIconBox = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t11Bold};
  white-space: nowrap;
`;

const TabNav = styled.nav`
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: 20px;
`;

const TabLink = styled(Link, {
  shouldForwardProp: (prop) => prop !== 'isActive',
})<{ isActive: boolean }>`
  margin-bottom: -1px;
  padding: 8px 4px;
  border-bottom: 2px solid
    ${({ theme, isActive }) =>
      isActive ? theme.colors.primaryBomBom : 'transparent'};

  color: ${({ theme, isActive }) =>
    isActive ? theme.colors.textPrimary : theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t7Bold};

  transition: color 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.textPrimary};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 2px;
  }
`;
