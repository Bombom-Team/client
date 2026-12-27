import { stamp } from '@/utils/recapStamp';
import { saveCanvasImage } from '@/utils/saveCanvasImage';
import type { Period, Recap } from '@/apis/recap/recap.api';

export const metrics = ({ reading, bookmarks, challenge }: Recap) => {
  const values = [
    {
      label: '읽은 뉴스레터',
      value: `${reading.articleCount.toLocaleString()}편`,
    },
    { label: '뉴스레터 종류', value: `${reading.newsletterCount}가지` },
    { label: '북마크', value: `${bookmarks.count}개` },
    {
      label: '가장 많이 읽은 뉴스레터',
      value: reading.topNewsletters[0]?.name ?? '기록 없음',
    },
  ];
  if (challenge.completedCount > 0)
    values.push(
      { label: '수료한 챌린지', value: `${challenge.completedCount}개` },
      {
        label: '평균 출석률(보호일 포함)',
        value: `${challenge.averageAttendanceRate}%`,
      },
    );
  return values;
};

export const saveCard = async (
  values: ReturnType<typeof metrics>,
  period: Period,
) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('캔버스 생성 실패');
  ctx.scale(3, 3);
  const ink = '#182426',
    orange = '#fe5e04';
  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    color = ink,
    width = 330,
  ) => {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px -apple-system,Arial,sans-serif`;
    ctx.fillText(value, x, y, width);
  };
  ctx.fillStyle = '#faf6ec';
  ctx.fillRect(0, 0, 360, 450);
  const art = new Image();
  art.src = stamp(period.endDate);
  await art.decode();
  ctx.drawImage(art, 194, 0, 175, 158);
  text('봄봄   /   리캡', 20, 44, 14, orange);
  text('나의 뉴스레터', 20, 91, 26);
  text('기록', 20, 122, 26);
  ctx.fillStyle = '#fffefa';
  ctx.fillRect(18, 164, 324, 226);
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = i % 2 ? orange : '#49688b';
    ctx.fillRect(18 + i * 18, 164, 12, 4);
  }
  values.forEach(({ label, value }, i) => {
    const x = 36 + 153 * (i % 2),
      y = 200 + (values.length === 6 ? 70 : 100) * Math.floor(i / 2);
    text(label, x, y, 12, '#655f58');
    text(value, x, y + 32, 24, i === 0 ? orange : ink, 132);
  });
  text(`${period.startDate}  —  ${period.endDate}`, 20, 426, 12, '#605d58');
  saveCanvasImage(canvas, `봄봄-${period.endDate}-리캡.png`);
};
