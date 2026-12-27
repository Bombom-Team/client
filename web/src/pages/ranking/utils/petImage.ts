const MIN_PET_LEVEL = 1;
const MAX_PET_LEVEL = 10;

// 봄이 캐릭터가 없는 회원은 첫 단계 그림으로 보여 준다.
export const getPetImageUrl = (level: number | null) => {
  const imageLevel = Math.min(
    MAX_PET_LEVEL,
    Math.max(MIN_PET_LEVEL, level ?? MIN_PET_LEVEL),
  );

  return `/assets/avif/pet-lv${imageLevel}.avif`;
};
