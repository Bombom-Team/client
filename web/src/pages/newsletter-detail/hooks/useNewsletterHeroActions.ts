import { sendMessageToRN, isWebView } from '@bombom/shared/ui-web';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { openSubscribeLink } from '../utils';
import { useAuth } from '@/contexts/AuthContext';
import { useNewsletterCategoryName } from '@/hooks/useNewsletterCategoryName';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { openExternalLink } from '@/utils/externalLink';
import type { GetNewsletterWithDetailResponse } from '@/apis/newsletters/newsletters.api';

export const useNewsletterHeroActions = (
  newsletter: GetNewsletterWithDetailResponse,
) => {
  const { t } = useTranslation();
  const getCategoryName = useNewsletterCategoryName();
  const { userProfile, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const subscribeButtonText = !isLoggedIn
    ? t('newsletterDetail.subscribeButton.loginRequired')
    : newsletter.isSubscribed
      ? t('newsletterDetail.subscribeButton.subscribed')
      : t('newsletterDetail.subscribeButton.subscribe');

  const isSubscribeDisabled = Boolean(isLoggedIn && newsletter.isSubscribed);

  const openMainSite = () => {
    openExternalLink(newsletter.mainPageUrl);
  };

  const handleSubscribeButtonClick = () => {
    if (!isLoggedIn) {
      trackEvent({
        category: 'Newsletter',
        action: '비로그인 구독버튼 클릭',
        label: newsletter.name,
      });

      if (isWebView()) {
        sendMessageToRN({
          type: 'SHOW_LOGIN_SCREEN',
        });
      } else {
        navigate({
          to: '/login',
          search: {
            redirect: `${window.location.pathname}${window.location.search}`,
          },
        });
      }
      return;
    }

    trackEvent({
      category: 'Newsletter',
      action: '구독하기 버튼 클릭',
      label: newsletter.name,
    });

    if (newsletter.source === 'MAEIL_MAIL') {
      navigate({ href: 'https://maeilmail.bombom.news' });
      return;
    }

    openSubscribeLink(newsletter.subscribeUrl, newsletter.name, userProfile);
  };

  const newsletterSummary = t('newsletterDetail.summary', {
    name: newsletter.name,
    category: getCategoryName(newsletter.category),
    issueCycle: newsletter.issueCycle,
    description: newsletter.description,
  });

  return {
    subscribeButtonText,
    isSubscribeDisabled,
    openMainSite,
    handleSubscribeButtonClick,
    newsletterSummary,
  };
};
