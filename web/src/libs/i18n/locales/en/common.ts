import { EN_ARCHIVE } from './archive';
import { EN_ARTICLE } from './article';
import { EN_BLOG } from './blog';
import { EN_BOMI } from './bomi';
import { EN_CHALLENGE } from './challenge';
import { EN_COMPONENTS } from './components';
import { EN_DETAIL } from './detail';
import { EN_EVENT } from './event';
import { EN_GUIDE } from './guide';
import { EN_HEADER } from './header';
import { EN_LANDING } from './landing';
import { EN_LOGIN } from './login';
import { EN_META } from './meta';
import { EN_MY } from './my';
import { EN_NEWSLETTER_CATEGORY } from './newsletterCategory';
import { EN_NEWSLETTER_DETAIL } from './newsletterDetail';
import { EN_NEWSLETTER_REQUEST } from './newsletterRequest';
import { EN_NOTICE } from './notice';
import { EN_PRIVACY_POLICY } from './privacyPolicy';
import { EN_RANKING } from './ranking';
import { EN_RECAP } from './recap';
import { EN_RECOMMEND } from './recommend';
import { EN_SHARED } from './shared';
import { EN_SIGNUP } from './signup';
import { EN_SIGNUP_SOURCE } from './signupSource';
import { EN_STORAGE } from './storage';
import { EN_SUPPORT } from './support';
import { EN_SYSTEM } from './system';
import { EN_TODAY } from './today';
import { EN_USER_INFO } from './userInfo';
import type { Translation } from '../../types';
import type { KO_COMMON } from '../ko/common';

export const EN_COMMON: Translation<typeof KO_COMMON> = {
  archive: EN_ARCHIVE,
  article: EN_ARTICLE,
  blog: EN_BLOG,
  bomi: EN_BOMI,
  challenge: EN_CHALLENGE,
  components: EN_COMPONENTS,
  detail: EN_DETAIL,
  event: EN_EVENT,
  guide: EN_GUIDE,
  header: EN_HEADER,
  landing: EN_LANDING,
  login: EN_LOGIN,
  meta: EN_META,
  my: EN_MY,
  newsletterCategory: EN_NEWSLETTER_CATEGORY,
  newsletterDetail: EN_NEWSLETTER_DETAIL,
  newsletterRequest: EN_NEWSLETTER_REQUEST,
  notice: EN_NOTICE,
  privacyPolicy: EN_PRIVACY_POLICY,
  ranking: EN_RANKING,
  recap: EN_RECAP,
  recommend: EN_RECOMMEND,
  shared: EN_SHARED,
  signup: EN_SIGNUP,
  signupSource: EN_SIGNUP_SOURCE,
  storage: EN_STORAGE,
  support: EN_SUPPORT,
  system: EN_SYSTEM,
  today: EN_TODAY,
  userInfo: EN_USER_INFO,
};
