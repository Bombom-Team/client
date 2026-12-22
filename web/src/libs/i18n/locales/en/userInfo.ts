import type { Translation } from '../../types';
import type { KO_USER_INFO } from '../ko/userInfo';

export const EN_USER_INFO: Translation<typeof KO_USER_INFO> = {
  validation: {
    nicknameRequired: 'Please enter a nickname.',
    nicknameFormat:
      'Nicknames must be 2–12 characters using Korean, English letters, numbers, or underscores.',
    emailRequired: 'Please enter an email.',
    emailTooLong: 'The part before @ must be 64 characters or fewer.',
    emailConsecutiveDots:
      "Email addresses can't contain consecutive dots (..).",
    emailFormat: 'Please enter a valid email address.',
    birthDateFormatExample:
      'Please enter a valid date of birth. e.g. 1999-01-23',
    birthDateFormat: 'Date of birth must be in YYYY-MM-DD format.',
    birthDateNotExist: 'This date does not exist.',
    birthDateFuture: "Future dates aren't allowed.",
  },
};
