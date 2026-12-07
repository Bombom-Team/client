import { KO_LOGIN } from './login';
import { KO_SIGNUP } from './signup';
import { KO_USER_INFO } from './userInfo';

export const KO_COMMON = {
  login: KO_LOGIN,
  signup: KO_SIGNUP,
  userInfo: KO_USER_INFO,
} as const;
