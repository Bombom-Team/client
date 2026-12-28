import { getNicknameLength, getPodiumNickname } from './podiumNickname';

describe('getPodiumNickname', () => {
  it('자동 닉네임이 길면 뒤에 붙은 번호를 뺀다', () => {
    expect(getPodiumNickname('강렬한고슴도치#4821')).toBe('강렬한고슴도치');
    expect(getPodiumNickname('행복한고래#0012')).toBe('행복한고래');
  });

  it('번호까지 써도 짧으면 그대로 보여 준다', () => {
    expect(getPodiumNickname('밝은곰#0012')).toBe('밝은곰#0012');
    expect(getPodiumNickname('행복한곰#0012')).toBe('행복한곰#0012');
  });

  it('직접 지은 닉네임은 길어도 바꾸지 않는다', () => {
    expect(getPodiumNickname('아침마다읽는사람')).toBe('아침마다읽는사람');
    expect(getPodiumNickname('책읽는사람들모임#1')).toBe('책읽는사람들모임#1');
    expect(getPodiumNickname('midnight#reader')).toBe('midnight#reader');
  });
});

describe('getNicknameLength', () => {
  it('한글 일곱 글자까지는 짧은 이름, 여덟 글자는 중간, 그보다 길면 긴 이름으로 본다', () => {
    expect(getNicknameLength(['강렬한고슴도치'])).toBe('short');
    expect(getNicknameLength(['긍정적인코스모스'])).toBe('medium');
    expect(getNicknameLength(['세상에서제일긴닉네임'])).toBe('long');
  });

  it('영문과 숫자는 한글보다 좁게 센다', () => {
    expect(getNicknameLength(['reader2026'])).toBe('short');
    expect(getNicknameLength(['midnightreaders'])).toBe('long');
  });

  it('여러 닉네임을 넘기면 가장 긴 것을 기준으로 정한다', () => {
    expect(getNicknameLength(['새싹', '긍정적인코스모스'])).toBe('medium');
  });

  it('닉네임이 없으면 짧은 이름으로 본다', () => {
    expect(getNicknameLength([])).toBe('short');
  });
});
