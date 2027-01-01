import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { Archive, Bookmark, Mail, Newspaper, NotebookPen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import EmptyState from '@/components/EmptyState/EmptyState';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';

const RECOMMEND_LINK = {
  to: '/',
  section: 'recommended',
  labelKey: 'today.emptyCard.recommendLink',
} as const;

const STORAGE_LINK = {
  to: '/storage',
  section: 'storage',
  labelKey: 'today.emptyCard.storageLink',
} as const;

const EMPTY_CONTENTS = {
  today: {
    icon: Mail,
    titleKey: 'today.empty',
    leadKey: 'today.emptyLead',
    link: RECOMMEND_LINK,
  },
  storage: {
    icon: Archive,
    titleKey: 'storage.empty',
    leadKey: 'storage.emptyLead',
    link: RECOMMEND_LINK,
  },
  bookmark: {
    icon: Bookmark,
    titleKey: 'archive.bookmark.empty',
    leadKey: 'archive.bookmark.emptyLead',
    link: STORAGE_LINK,
  },
  memo: {
    icon: NotebookPen,
    titleKey: 'archive.memo.empty',
    leadKey: 'archive.memo.emptyLead',
    link: STORAGE_LINK,
  },
  subscription: {
    icon: Newspaper,
    titleKey: 'my.subscriptions.empty',
    leadKey: 'my.subscriptions.emptyLead',
    link: RECOMMEND_LINK,
  },
} as const;

interface EmptyLetterCardProps {
  variant: keyof typeof EMPTY_CONTENTS;
}

const EmptyLetterCard = ({ variant }: EmptyLetterCardProps) => {
  const { t } = useTranslation();
  useTrackedView('screen_state_viewed', { state: 'empty' });
  const { icon, titleKey, leadKey, link } = EMPTY_CONTENTS[variant];

  return (
    <EmptyState icon={icon} title={t(titleKey)} description={t(leadKey)}>
      <LinkButton
        to={link.to}
        onClick={() =>
          trackPostHogEvent('navigation_clicked', {
            section: link.section,
            location: 'empty',
            trigger: 'link',
          })
        }
      >
        {t(link.labelKey)}
      </LinkButton>
    </EmptyState>
  );
};

export default EmptyLetterCard;

const LinkButton = styled(Link)`
  padding: 12px 20px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 12px;

  display: inline-block;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Bold};

  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 2px;
  }
`;
