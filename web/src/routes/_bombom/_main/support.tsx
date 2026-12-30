import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import {
  createFileRoute,
  Outlet,
  useMatches,
  useNavigate,
} from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { PC_CONTENT_MAX_WIDTH } from '@/components/PageLayout/PageLayout.constants';
import PageTitle from '@/components/PageTitle/PageTitle';
import HeadsetIcon from '#/assets/svg/headset.svg';

type SupportTab = 'FAQ' | 'INQUIRY';

export const Route = createFileRoute('/_bombom/_main/support')({
  component: SupportLayout,
});

function SupportLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const matches = useMatches();
  const device = useDevice();
  const isPC = device === 'pc';
  const isInquiryTabActive = matches.some((match) =>
    match.pathname.startsWith('/support/inquiry'),
  );
  const activeTab: SupportTab = isInquiryTabActive ? 'INQUIRY' : 'FAQ';

  const handleTabSelect = (tab: SupportTab) => {
    if (tab === activeTab) return;
    navigate({ to: tab === 'FAQ' ? '/support' : '/support/inquiry' });
  };

  return (
    <Container isPC={isPC}>
      {isPC ? (
        <PageTitle icon={HeadsetIcon}>{t('support.title')}</PageTitle>
      ) : (
        <Title>{t('support.title')}</Title>
      )}

      <TabContent>
        <TabList role="tablist">
          <TabButton
            type="button"
            role="tab"
            aria-selected={activeTab === 'FAQ'}
            selected={activeTab === 'FAQ'}
            onClick={() => handleTabSelect('FAQ')}
          >
            FAQ
          </TabButton>
          <TabButton
            type="button"
            role="tab"
            aria-selected={activeTab === 'INQUIRY'}
            selected={activeTab === 'INQUIRY'}
            onClick={() => handleTabSelect('INQUIRY')}
          >
            {t('support.inquiryLink')}
          </TabButton>
        </TabList>

        <Outlet />
      </TabContent>
    </Container>
  );
}

// 모바일은 마이페이지에서 들어가는 화면들과 제목 아래 간격(20px)을 맞춘다
const Container = styled.main<{ isPC: boolean }>`
  width: 100%;
  max-width: ${PC_CONTENT_MAX_WIDTH}px;
  margin: 0 auto;

  display: flex;
  gap: ${({ isPC }) => (isPC ? 24 : 20)}px;
  flex-direction: column;

  box-sizing: border-box;
`;

// 탭과 탭 내용 사이 간격은 제목 아래 간격과 따로 유지한다
const TabContent = styled.div`
  display: flex;
  gap: 24px;
  flex-direction: column;
`;

// 모바일은 하단 탭 위에 쌓인 화면이라 마이페이지 하위 화면과 같은 제목 크기를 쓴다
const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t9Bold};
`;

const TabList = styled.div`
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: 24px;
`;

const TabButton = styled.button<{ selected: boolean }>`
  margin-bottom: -1px;
  padding: 12px 4px;
  border-bottom: 2px solid
    ${({ selected, theme }) =>
      selected ? theme.colors.primaryBomBom : 'transparent'};

  color: ${({ selected, theme }) =>
    selected ? theme.colors.textPrimary : theme.colors.textSecondary};
  font: ${({ selected, theme }) =>
    selected ? theme.fonts.t6Bold : theme.fonts.t6Regular};

  transition:
    color 0.2s ease-in-out,
    border-color 0.2s ease-in-out;

  &:hover {
    color: ${({ theme }) => theme.colors.textPrimary};
  }
`;
