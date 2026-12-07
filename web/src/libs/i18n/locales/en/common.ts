import { EN_LOGIN } from './login';
import type { Translation } from '../../types';
import type { KO_COMMON } from '../ko/common';

export const EN_COMMON: Translation<typeof KO_COMMON> = {
  login: EN_LOGIN,
};
