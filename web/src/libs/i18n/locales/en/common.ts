import { EN_CHALLENGE } from './challenge';
import { EN_DETAIL } from './detail';
import { EN_HEADER } from './header';
import { EN_LOGIN } from './login';
import { EN_MY } from './my';
import { EN_NEWSLETTER_DETAIL } from './newsletterDetail';
import { EN_RANKING } from './ranking';
import { EN_RECOMMEND } from './recommend';
import { EN_SHARED } from './shared';
import { EN_SIGNUP } from './signup';
import { EN_STORAGE } from './storage';
import { EN_TODAY } from './today';
import { EN_USER_INFO } from './userInfo';
import type { Translation } from '../../types';
import type { KO_COMMON } from '../ko/common';

export const EN_COMMON: Translation<typeof KO_COMMON> = {
  challenge: EN_CHALLENGE,
  detail: EN_DETAIL,
  header: EN_HEADER,
  login: EN_LOGIN,
  my: EN_MY,
  newsletterDetail: EN_NEWSLETTER_DETAIL,
  ranking: EN_RANKING,
  recommend: EN_RECOMMEND,
  shared: EN_SHARED,
  signup: EN_SIGNUP,
  storage: EN_STORAGE,
  today: EN_TODAY,
  userInfo: EN_USER_INFO,
};
