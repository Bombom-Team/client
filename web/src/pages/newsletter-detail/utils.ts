import { t } from 'i18next';
import { MAILY_DOMAIN, STIBEE_DOMAIN } from './constants';
import { copyToClipboard } from '@/utils/copy';
import { openExternalLink } from '@/utils/externalLink';
import type { UserProfile } from '@/types/me';

export const isStibee = (baseUrl: string) => {
  return baseUrl.includes(STIBEE_DOMAIN);
};

export const isMaily = (baseUrl: string) => {
  return baseUrl.includes(MAILY_DOMAIN);
};

export const buildSubscribeUrl = (
  baseUrl: string,
  userInfo: { email: string; nickname: string },
) => {
  const url = new URL(baseUrl);

  if (isStibee(baseUrl)) {
    url.searchParams.set('email', userInfo.email);
    url.searchParams.set('name', userInfo.nickname);
  }
  if (isMaily(baseUrl)) {
    url.searchParams.set('email', userInfo.email);
    url.searchParams.set('nickname', userInfo.nickname);
    url.searchParams.set('pop', 'up');
  }

  return url.toString();
};

export const openSubscribeLink = (
  link: string,
  newsletterName: string,
  userProfile?: UserProfile | null,
) => {
  if (!userProfile) return;

  if (!isStibee(link) && !isMaily(link)) {
    copyToClipboard(userProfile.email);
    alert(t('newsletterDetail.emailCopiedAlert'));
  }

  const subscribeUrl = buildSubscribeUrl(link, userProfile);

  openExternalLink(subscribeUrl);
};
