import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { NewsletterTab } from '../types';

interface NewsletterTabsProps {
  activeTab: NewsletterTab;
  onTabChange: (tab: NewsletterTab) => void;
}

const NewsletterTabs = ({ activeTab, onTabChange }: NewsletterTabsProps) => {
  const { t } = useTranslation();
  return (
    <TabHeader>
      <TabButton
        isActive={activeTab === 'detail'}
        onClick={() => {
          if (activeTab !== 'detail')
            trackPostHogEvent('newsletter_tab_changed', { step: 'detail' });
          onTabChange('detail');
        }}
      >
        {t('newsletterDetail.introduction')}
      </TabButton>
      <TabButton
        isActive={activeTab === 'previous'}
        onClick={() => {
          if (activeTab !== 'previous')
            trackPostHogEvent('newsletter_tab_changed', { step: 'previous' });
          onTabChange('previous');
        }}
      >
        {t('newsletterDetail.previousNewsletters')}
      </TabButton>
    </TabHeader>
  );
};

export default NewsletterTabs;

const TabHeader = styled.div`
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};
  display: flex;
`;

const TabButton = styled.button<{ isActive: boolean }>`
  padding: 12px 0;
  border-bottom: 2px solid
    ${({ theme, isActive }) =>
      isActive ? theme.colors.primaryBomBom : 'transparent'};

  flex: 1;

  background: none;
  color: ${({ theme, isActive }) =>
    isActive ? theme.colors.primaryBomBom : theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.colors.primaryBomBom};
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
`;
