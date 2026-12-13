import { toast } from '@bombom/shared/ui-web';
import { t } from 'i18next';
import { useCallback } from 'react';
import { copyToClipboard } from '@/utils/copy';

export const useSharePost = () => {
  const copyShareLink = useCallback(async () => {
    try {
      await copyToClipboard(window.location.href);
      toast.success(t('blog.linkCopied'));
    } catch {
      toast.error(t('blog.linkCopyFailed'));
    }
  }, []);

  return { copyShareLink };
};
