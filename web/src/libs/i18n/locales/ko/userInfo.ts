export const KO_USER_INFO = {
  validation: {
    nicknameRequired: '닉네임을 입력해주세요.',
    nicknameFormat: '닉네임은 2–12자, 한글/영문/숫자/밑줄만 가능합니다.',
    emailRequired: '이메일을 입력해주세요.',
    emailTooLong: '이메일 로컬파트 길이는 64자 이하여야 합니다.',
    emailConsecutiveDots: '이메일에 연속된 마침표(..)는 사용할 수 없습니다.',
    emailFormat: '이메일 형식이 올바르지 않습니다.',
    birthDateFormatExample: '생년월일 형식이 올바르지 않습니다. 예) 1999-01-23',
    birthDateFormat: '생년월일은 YYYY-MM-DD 형식이어야 합니다.',
    birthDateNotExist: '존재하지 않는 날짜입니다.',
    birthDateFuture: '미래 날짜는 입력할 수 없습니다.',
  },
} as const;
