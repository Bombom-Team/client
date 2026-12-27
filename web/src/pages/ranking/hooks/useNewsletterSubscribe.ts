import { useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import { useNavigateToLogin } from './useNavigateToLogin';
import { MAEIL_MAIL_URL } from '@/constants/newsletter';
import { useAuth } from '@/contexts/AuthContext';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { openSubscribeLink } from '@/pages/newsletter-detail/utils';
import type { NewsletterRankItem } from '@/apis/newsletters/newsletters.api';

// 뉴스레터 상세 화면의 구독 버튼과 같은 경로로 연다. 봄봄 이메일로 구독해야 뉴스레터가 봄봄에 도착한다.
export const useNewsletterSubscribe = () => {
  const navigate = useNavigate();
  const navigateToLogin = useNavigateToLogin();
  const { isLoggedIn, userProfile } = useAuth();

  return useCallback(
    ({
      newsletterId,
      name,
      source,
      subscribeUrl,
      rank,
    }: NewsletterRankItem) => {
      trackPostHogEvent('newsletter_subscribe_clicked', {
        section: 'ranking',
        newsletter_id: newsletterId,
        position: rank,
      });
      trackEvent({
        category: 'Newsletter',
        action: isLoggedIn ? '구독하기 버튼 클릭' : '비로그인 구독버튼 클릭',
        label: name,
      });

      if (!isLoggedIn) {
        navigateToLogin();
        return;
      }
      if (source === 'MAEIL_MAIL') {
        navigate({ href: MAEIL_MAIL_URL });
        return;
      }
      openSubscribeLink(subscribeUrl, name, userProfile, newsletterId);
    },
    [isLoggedIn, navigate, navigateToLogin, userProfile],
  );
};
