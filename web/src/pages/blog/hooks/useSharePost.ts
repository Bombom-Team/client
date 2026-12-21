import { toast } from '@bombom/shared/ui-web';
import { t } from 'i18next';
import { useCallback } from 'react';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { copyToClipboard } from '@/utils/copy';

export const useSharePost = () => {
  const copyShareLink = useCallback(async () => {
    try {
      await copyToClipboard(window.location.href);
      trackPostHogEvent('blog_link_copied', {});
      toast.success(t('blog.linkCopied'));
    } catch {
      toast.error(t('blog.linkCopyFailed'));
    }
  }, []);

  return { copyShareLink };
};
