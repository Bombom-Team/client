import { EN_RANKING } from './ranking';
import type { Translation } from '../../types';
import type { KO_COMMON } from '../ko/common';

export const EN_COMMON: Translation<typeof KO_COMMON> = {
  ranking: EN_RANKING,
};
