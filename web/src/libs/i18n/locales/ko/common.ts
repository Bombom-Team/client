import { KO_HEADER } from './header';
import { KO_LOGIN } from './login';
import { KO_RECOMMEND } from './recommend';
import { KO_SIGNUP } from './signup';
import { KO_USER_INFO } from './userInfo';

export const KO_COMMON = {
  header: KO_HEADER,
  login: KO_LOGIN,
  recommend: KO_RECOMMEND,
  signup: KO_SIGNUP,
  userInfo: KO_USER_INFO,
} as const;
