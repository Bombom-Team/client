// 반올림한 퍼센트의 합이 항상 100이 되도록, 버린 소수점이 큰 항목부터 1씩 더한다.
export const getRoundedPercents = (counts: number[]) => {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total === 0) return counts.map(() => 0);

  const exactPercents = counts.map((count) => (count / total) * 100);
  const percents = exactPercents.map(Math.floor);
  const remainders = exactPercents
    .map((exactPercent, index) => ({
      index,
      remainder: exactPercent - Math.floor(exactPercent),
    }))
    .sort((first, second) => second.remainder - first.remainder);
  const shortage = 100 - percents.reduce((sum, percent) => sum + percent, 0);

  remainders.slice(0, shortage).forEach(({ index }) => {
    percents[index] = (percents[index] ?? 0) + 1;
  });

  return percents;
};
