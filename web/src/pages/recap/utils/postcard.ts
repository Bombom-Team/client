import { isAndroid, isIOS } from '@bombom/shared/ui-web';
import { t } from 'i18next';
import { getCurrentLocale } from '@/libs/i18n/currentLocale';
import { isChallengeAvailable } from '@/utils/challengeAvailability';
import { stamp } from '@/utils/recapStamp';
import { saveCanvasImage } from '@/utils/saveCanvasImage';
import type { Period, Recap } from '@/apis/recap/recap.api';

export const metrics = ({ reading, bookmarks, challenge }: Recap) => {
  const values: { label: string; value: string }[] = [
    {
      label: t('recap.volume'),
      value: t('recap.issueCount', { count: reading.articleCount }),
    },
    {
      label: t('recap.newsletters'),
      value: t('recap.titles', { count: reading.newsletterCount }),
    },
    {
      label: t('recap.bookmarks'),
      value: t('recap.number', { count: bookmarks.count }),
    },
    {
      label: t('recap.most'),
      value: reading.topNewsletters[0]?.name ?? t('recap.none'),
    },
  ];
  if (isChallengeAvailable(getCurrentLocale()) && challenge.completedCount > 0)
    values.push(
      {
        label: t('recap.completed'),
        value: t('recap.number', { count: challenge.completedCount }),
      },
      {
        label: t('recap.attendance'),
        value: `${challenge.averageAttendanceRate}%`,
      },
    );
  return values;
};

const loadPostcardFont = async () => {
  if (!isAndroid() && !isIOS()) return '-apple-system, Arial, sans-serif';

  // 글꼴 요청이 지연되거나 실패해도 엽서를 저장할 수 있게 한다.
  let timer: number | undefined;
  try {
    const faces = await Promise.race([
      document.fonts.load('bold 12px "Nanum Gothic"', '봄봄 2026'),
      new Promise<null>((resolve) => {
        timer = window.setTimeout(() => resolve(null), 2000);
      }),
    ]);
    if (faces?.length) return '"Nanum Gothic", system-ui, sans-serif';
  } catch {
    // 웹 폰트를 사용할 수 없으면 기기 기본 글꼴을 쓴다.
  } finally {
    window.clearTimeout(timer);
  }
  return 'system-ui, sans-serif';
};

export const saveCard = async (
  values: ReturnType<typeof metrics>,
  period: Period,
) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  // Android WebView에서 PNG로 변환할 때 가장자리가 잘리는 현상을 방지한다.
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('캔버스 생성 실패');
  ctx.scale(3, 3);
  const ink = '#182426',
    orange = '#fe5e04';
  const art = new Image();
  art.src = stamp(period.endDate);
  const [fontFamily] = await Promise.all([loadPostcardFont(), art.decode()]);
  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    color = ink,
    width = 330,
  ) => {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px ${fontFamily}`;
    ctx.fillText(value, x, y, width);
  };
  ctx.fillStyle = '#faf6ec';
  ctx.fillRect(0, 0, 360, 450);
  ctx.drawImage(art, 194, 0, 175, 158);
  text(t('recap.title'), 20, 44, 14, orange);
  text(t('recap.cardTop'), 20, 91, 26);
  text(t('recap.cardBottom'), 20, 122, 26);
  ctx.fillStyle = '#fffefa';
  ctx.fillRect(18, 164, 324, 226);
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = i % 2 ? orange : '#49688b';
    ctx.fillRect(18 + i * 18, 164, 12, 4);
  }
  values.forEach(({ label, value }, i) => {
    const x = 36 + 153 * (i % 2),
      y = 200 + (values.length === 6 ? 70 : 100) * Math.floor(i / 2);
    text(label, x, y, 12, '#655f58', 132);
    text(value, x, y + 32, 24, i === 0 ? orange : ink, 132);
  });
  text(`${period.startDate}  —  ${period.endDate}`, 20, 426, 12, '#605d58');
  saveCanvasImage(canvas, t('recap.filename', { date: period.endDate }));
};
