import { theme } from '@bombom/shared/theme';
import { ChevronIcon } from '@bombom/shared/ui-web';
import { useTranslation } from 'react-i18next';
import ReadCompleteCheck from '../ReadCompleteCheck/ReadCompleteCheck';
import FloatingActionPanel from '@/components/FloatingActionPanel/FloatingActionPanel';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import ArticleFontSizeControl from '@/pages/detail/components/ArticleFontSizeControl/ArticleFontSizeControl';
import type { ArticleFontSizePercentage } from '../../constants/articleFontSize';
import BookmarkActiveIcon from '#/assets/svg/bookmark-active.svg';
import BookmarkInactiveIcon from '#/assets/svg/bookmark-inactive.svg';

const ARTICLE_MAX_WIDTH = 700;

interface ArticleActionButtonsProps {
  isRead: boolean;
  bookmarked: boolean;
  percentage: ArticleFontSizePercentage;
  onBookmarkClick: () => void;
  onFontSizeSelect: (percentage: ArticleFontSizePercentage) => void;
}

const ArticleActionButtons = ({
  isRead,
  bookmarked,
  percentage,
  onBookmarkClick,
  onFontSizeSelect,
}: ArticleActionButtonsProps) => {
  const { t } = useTranslation();
  return (
    <FloatingActionPanel
      top="80vh"
      left={`calc(50% - (${ARTICLE_MAX_WIDTH / 2}px + 90px))`}
      actions={[
        ...(isRead
          ? [
              {
                icon: <ReadCompleteCheck size={32} />,
                ariaLabel: t('detail.actions.readComplete'),
              },
            ]
          : []),
        {
          icon: null,
          content: (
            <ArticleFontSizeControl
              percentage={percentage}
              onSelect={onFontSizeSelect}
            />
          ),
          ariaLabel: t('detail.actions.fontSize'),
        },
        {
          icon: bookmarked ? (
            <BookmarkActiveIcon width={28} height={28} />
          ) : (
            <BookmarkInactiveIcon
              width={28}
              height={28}
              color={theme.colors.primaryBomBom}
            />
          ),
          onClick: onBookmarkClick,
          ariaLabel: t('detail.actions.bookmark'),
        },
        {
          icon: (
            <ChevronIcon
              direction="up"
              width={28}
              height={28}
              color={theme.colors.icons}
            />
          ),
          onClick: () => {
            trackPostHogEvent('article_scroll_to_top', {});
            window.scrollTo({ top: 0, behavior: 'smooth' });
          },
          ariaLabel: t('detail.actions.scrollTop'),
        },
      ]}
    />
  );
};

export default ArticleActionButtons;
