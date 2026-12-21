import { useEffect } from 'react';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { openExternalLink } from '@/utils/externalLink';
import type { RefObject } from 'react';

export const useExternalLinkHandler = (
  contentRef: RefObject<HTMLDivElement | null>,
) => {
  useEffect(() => {
    const contentEl = contentRef.current;
    if (!contentEl) return;

    const handleClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest('a');
      if (link && link.href) {
        trackPostHogEvent('article_external_link_clicked', {});
        e.preventDefault();
        openExternalLink(link.href);
      }
    };

    contentEl.addEventListener('click', handleClick);
    return () => contentEl.removeEventListener('click', handleClick);
  }, [contentRef]);
};
