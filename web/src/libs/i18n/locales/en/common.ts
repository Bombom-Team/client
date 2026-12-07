import { EN_HEADER } from './header';
import { EN_LOGIN } from './login';
import { EN_RECOMMEND } from './recommend';
import { EN_SIGNUP } from './signup';
import { EN_USER_INFO } from './userInfo';
import type { Translation } from '../../types';
import type { KO_COMMON } from '../ko/common';

export const EN_COMMON: Translation<typeof KO_COMMON> = {
  header: EN_HEADER,
  login: EN_LOGIN,
  recommend: EN_RECOMMEND,
  signup: EN_SIGNUP,
  userInfo: EN_USER_INFO,
};
