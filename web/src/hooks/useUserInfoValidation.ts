import { t } from 'i18next';
import { useState, useCallback } from 'react';

export type FieldError = string | null;

const nicknameRegex = /^[가-힣a-zA-Z0-9_]{2,12}$/;
const emailLocalRegex = /^[A-Za-z0-9._-]{3,30}$/;
const consecutiveDots = /\.\./;

export const validateNickname = (nickname: string): FieldError => {
  const trimmedNickname = nickname.trim();
  if (!trimmedNickname) return t('userInfo.validation.nicknameRequired');
  if (!nicknameRegex.test(trimmedNickname))
    return t('userInfo.validation.nicknameFormat');
  return null;
};

export const validateEmailLocal = (emailLocal: string): FieldError => {
  const trimmedEmailLocal = emailLocal.trim();
  if (!trimmedEmailLocal) return t('userInfo.validation.emailRequired');
  if (trimmedEmailLocal.length > 64)
    return t('userInfo.validation.emailTooLong');
  if (consecutiveDots.test(trimmedEmailLocal))
    return t('userInfo.validation.emailConsecutiveDots');
  if (!emailLocalRegex.test(trimmedEmailLocal))
    return t('userInfo.validation.emailFormat');
  return null;
};

export const validateBirthDate = (input: string): FieldError => {
  const trimmedInput = input.trim();
  if (!trimmedInput) return null;
  if (trimmedInput.length < 7 || trimmedInput[4] !== '-') {
    return t('userInfo.validation.birthDateFormatExample');
  }
  if (
    trimmedInput.length !== 10 ||
    trimmedInput[4] !== '-' ||
    trimmedInput[7] !== '-'
  ) {
    return t('userInfo.validation.birthDateFormat');
  }

  const [yStr, mStr, dStr] = trimmedInput.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);

  const inputDate = new Date(trimmedInput);
  const isValid =
    !Number.isNaN(inputDate.getTime()) &&
    inputDate.getUTCFullYear() === year &&
    inputDate.getUTCMonth() + 1 === month &&
    inputDate.getUTCDate() === day;
  if (!isValid) return t('userInfo.validation.birthDateNotExist');

  const today = Date.now();
  const inputTime = inputDate.getTime();
  if (inputTime > today) return t('userInfo.validation.birthDateFuture');

  return null;
};

export const formatBirthDate = (input: string): string => {
  const digits = input.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 4) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 4)}-${digits.slice(4, 6)}`;
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
};

export const useUserInfoValidation = () => {
  const [nicknameError, setNicknameError] = useState<FieldError>(null);
  const [emailError, setEmailError] = useState<FieldError>(null);
  const [birthDateError, setBirthDateError] = useState<FieldError>(null);

  const validateNicknameField = useCallback((nickname: string) => {
    const error = validateNickname(nickname);
    setNicknameError(error);
    return error === null;
  }, []);

  const validateEmailField = useCallback((emailLocal: string) => {
    const error = validateEmailLocal(emailLocal);
    setEmailError(error);
    return error === null;
  }, []);

  const validateBirthDateField = useCallback((birthDate: string) => {
    const error = validateBirthDate(birthDate);
    setBirthDateError(error);
    return error === null;
  }, []);

  const clearNicknameError = useCallback(() => {
    setNicknameError(null);
  }, []);

  const clearEmailError = useCallback(() => {
    setEmailError(null);
  }, []);

  const clearBirthDateError = useCallback(() => {
    setBirthDateError(null);
  }, []);

  const clearAllErrors = useCallback(() => {
    setNicknameError(null);
    setEmailError(null);
    setBirthDateError(null);
  }, []);

  const isFormValid = useCallback(
    (fields: {
      nickname?: string;
      emailLocal?: string;
      birthDate?: string;
    }) => {
      const { nickname, emailLocal, birthDate } = fields;

      let isValid = true;

      if (nickname !== undefined) {
        isValid = isValid && validateNicknameField(nickname);
      }

      if (emailLocal !== undefined) {
        isValid = isValid && validateEmailField(emailLocal);
      }

      if (birthDate !== undefined && birthDate.trim()) {
        isValid = isValid && validateBirthDateField(birthDate);
      }

      return isValid;
    },
    [validateNicknameField, validateEmailField, validateBirthDateField],
  );

  return {
    nicknameError,
    emailError,
    birthDateError,

    validateNicknameField,
    validateEmailField,
    validateBirthDateField,
    isFormValid,

    clearNicknameError,
    clearEmailError,
    clearBirthDateError,
    clearAllErrors,

    formatBirthDate,

    setNicknameError,
    setEmailError,
    setBirthDateError,
  };
};
