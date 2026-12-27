import { KO_ARCHIVE } from './archive';
import { KO_ARTICLE } from './article';
import { KO_BLOG } from './blog';
import { KO_BOMI } from './bomi';
import { KO_CHALLENGE } from './challenge';
import { KO_COMPONENTS } from './components';
import { KO_DETAIL } from './detail';
import { KO_EVENT } from './event';
import { KO_GUIDE } from './guide';
import { KO_HEADER } from './header';
import { KO_LANDING } from './landing';
import { KO_LOGIN } from './login';
import { KO_META } from './meta';
import { KO_MY } from './my';
import { KO_NEWSLETTER_CATEGORY } from './newsletterCategory';
import { KO_NEWSLETTER_DETAIL } from './newsletterDetail';
import { KO_NEWSLETTER_REQUEST } from './newsletterRequest';
import { KO_NOTICE } from './notice';
import { KO_PRIVACY_POLICY } from './privacyPolicy';
import { KO_RANKING } from './ranking';
import { KO_RECAP } from './recap';
import { KO_RECOMMEND } from './recommend';
import { KO_SHARED } from './shared';
import { KO_SIGNUP } from './signup';
import { KO_SIGNUP_SOURCE } from './signupSource';
import { KO_STORAGE } from './storage';
import { KO_SUPPORT } from './support';
import { KO_SYSTEM } from './system';
import { KO_TODAY } from './today';
import { KO_USER_INFO } from './userInfo';

export const KO_COMMON = {
  archive: KO_ARCHIVE,
  article: KO_ARTICLE,
  blog: KO_BLOG,
  bomi: KO_BOMI,
  challenge: KO_CHALLENGE,
  components: KO_COMPONENTS,
  detail: KO_DETAIL,
  event: KO_EVENT,
  guide: KO_GUIDE,
  header: KO_HEADER,
  landing: KO_LANDING,
  login: KO_LOGIN,
  meta: KO_META,
  my: KO_MY,
  newsletterCategory: KO_NEWSLETTER_CATEGORY,
  newsletterDetail: KO_NEWSLETTER_DETAIL,
  newsletterRequest: KO_NEWSLETTER_REQUEST,
  notice: KO_NOTICE,
  privacyPolicy: KO_PRIVACY_POLICY,
  ranking: KO_RANKING,
  recap: KO_RECAP,
  recommend: KO_RECOMMEND,
  shared: KO_SHARED,
  signup: KO_SIGNUP,
  signupSource: KO_SIGNUP_SOURCE,
  storage: KO_STORAGE,
  support: KO_SUPPORT,
  system: KO_SYSTEM,
  today: KO_TODAY,
  userInfo: KO_USER_INFO,
} as const;
