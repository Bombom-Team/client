import { ChevronIcon, useDevice } from '@bombom/shared/ui-web';
import { useTranslation } from 'react-i18next';
import FloatingActionPanel from '@/components/FloatingActionPanel/FloatingActionPanel';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useSharePost } from '@/pages/blog/hooks/useSharePost';
import ShareIcon from '#/assets/svg/share.svg';

const FloatingPostPanel = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const { copyShareLink } = useSharePost();

  const scrollToTop = () => {
    trackPostHogEvent('blog_scroll_to_top', {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (device !== 'pc') {
    return null;
  }

  return (
    <FloatingActionPanel
      top="50%"
      left="max(12px, 4%)"
      actions={[
        {
          icon: <ChevronIcon direction="up" width={28} height={28} />,
          onClick: scrollToTop,
          ariaLabel: t('blog.scrollTop'),
        },
        {
          icon: <ShareIcon width={24} height={24} />,
          onClick: copyShareLink,
          ariaLabel: t('blog.share'),
        },
      ]}
    />
  );
};

export default FloatingPostPanel;
