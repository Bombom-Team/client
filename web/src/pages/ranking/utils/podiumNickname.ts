export type NicknameLength = 'short' | 'medium' | 'long';

// 너비는 한글 한 글자를 1로 센다. 영문·숫자·기호는 한글보다 좁다.
const WIDE_CHARACTER = /[\u1100-\uffff]/;
const NARROW_CHARACTER_WIDTH = 0.6;

const SHORT_NICKNAME_MAX_WIDTH = 7;
const MEDIUM_NICKNAME_MAX_WIDTH = 8;

// 가입할 때 자동으로 받은 닉네임. 끝에 네 자리 번호가 붙는다. 예: '강렬한고슴도치#4821'
const AUTO_NICKNAME = /^(.+)#\d{4}$/;

const getNicknameWidth = (nickname: string) => {
  const characters = [...nickname];
  const wideCount = characters.filter((character) =>
    WIDE_CHARACTER.test(character),
  ).length;

  return wideCount + (characters.length - wideCount) * NARROW_CHARACTER_WIDTH;
};

// 시상대는 칸이 좁아, 이름이 길면 글자를 줄이기 전에 자동 닉네임의 번호부터 뺀다
export const getPodiumNickname = (nickname: string) =>
  getNicknameWidth(nickname) > SHORT_NICKNAME_MAX_WIDTH
    ? nickname.replace(AUTO_NICKNAME, '$1')
    : nickname;

// 같은 크기로 쓸 닉네임을 함께 넘기면 가장 긴 것을 기준으로 정한다
export const getNicknameLength = (nicknames: string[]): NicknameLength => {
  const longestWidth = Math.max(0, ...nicknames.map(getNicknameWidth));

  if (longestWidth <= SHORT_NICKNAME_MAX_WIDTH) return 'short';
  if (longestWidth <= MEDIUM_NICKNAME_MAX_WIDTH) return 'medium';
  return 'long';
};
