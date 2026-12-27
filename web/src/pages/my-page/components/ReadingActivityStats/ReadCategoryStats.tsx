import { theme } from '@bombom/shared/theme';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ActivityBlock from './ActivityBlock';
import { getRoundedPercents } from '../../utils/roundedPercents';
import { trackReadingActivityInteraction } from '../../utils/trackReadingActivity';
import { queries } from '@/apis/queries';
import { useNewsletterCategoryName } from '@/hooks/useNewsletterCategoryName';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { ViewMonth } from '../../types/viewMonth';

interface ReadCategoryStatsProps {
  viewMonth: ViewMonth;
}

const CATEGORY_COLORS = [
  theme.colors.primaryBomBom,
  theme.colors.chartBlue,
  theme.colors.chartPurple,
  theme.colors.chartGreen,
  theme.colors.chartYellow,
  theme.colors.chartPink,
  theme.colors.chartTeal,
  theme.colors.chartBrown,
];
const FADED_ALPHA = '40';

const ReadCategoryStats = ({ viewMonth }: ReadCategoryStatsProps) => {
  const { t } = useTranslation();
  const getCategoryName = useNewsletterCategoryName();
  const device = useDevice();
  const isMobile = device !== 'pc';
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const {
    data: stats,
    isLoading,
    isError,
  } = useQuery(queries.categoryStats(viewMonth));

  // 이미 받은 데이터가 있으면 다시 받기에 실패해도 그 데이터를 보여 준다.
  const isFailed = isError && !stats;
  const sortedCategories = [...(stats?.categories ?? [])].sort(
    (first, second) => second.count - first.count,
  );
  const total = sortedCategories.reduce((sum, { count }) => sum + count, 0);
  const percents = getRoundedPercents(
    sortedCategories.map(({ count }) => count),
  );
  const activeId = hoveredId ?? selectedId;

  let accumulatedCount = 0;
  const categories = sortedCategories.map((category, index) => {
    const color =
      CATEGORY_COLORS[index % CATEGORY_COLORS.length] ??
      theme.colors.primaryBomBom;
    const start = (accumulatedCount / total) * 100;
    accumulatedCount += category.count;
    const end = (accumulatedCount / total) * 100;
    const isDimmed = activeId !== null && activeId !== category.id;

    return {
      ...category,
      name: getCategoryName(category.name),
      color,
      percent: percents[index] ?? 0,
      segment: `${isDimmed ? `${color}${FADED_ALPHA}` : color} ${start}% ${end}%`,
    };
  });
  const activeCategory = categories.find(({ id }) => id === activeId);

  return (
    <ActivityBlock title={t('my.activity.category.title')}>
      <Container
        ref={
          stats
            ? observeExposure('reading_stat_viewed', {
                stat: 'category',
                ...viewMonth,
                data_state: !categories.length ? 'empty' : 'ready',
              })
            : isFailed
              ? observeExposure('screen_state_viewed', {
                  ...viewMonth,
                  state: 'error',
                  stat: 'category',
                })
              : undefined
        }
        isMobile={isMobile}
      >
        {isLoading && <Message>{t('my.activity.category.loading')}</Message>}
        {isFailed && <Message>{t('my.activity.category.failed')}</Message>}
        {!isLoading && !isFailed && categories.length === 0 && (
          <Message>{t('my.activity.category.empty')}</Message>
        )}
        {categories.length > 0 && (
          <>
            <DonutChart
              role="img"
              aria-label={
                activeCategory
                  ? t('my.activity.category.activeLabel', {
                      name: activeCategory.name,
                      percent: activeCategory.percent,
                      count: activeCategory.count,
                    })
                  : t('my.activity.category.totalLabel', { count: total })
              }
              segments={categories.map(({ segment }) => segment).join(', ')}
            >
              <DonutCenter>
                <DonutValue>
                  {activeCategory
                    ? `${activeCategory.percent}%`
                    : t('my.activity.category.count', { count: total })}
                </DonutValue>
                {activeCategory && (
                  <DonutCaption>
                    {t('my.activity.category.count', {
                      count: activeCategory.count,
                    })}
                  </DonutCaption>
                )}
              </DonutCenter>
            </DonutChart>

            <CategoryList onPointerLeave={() => setHoveredId(null)}>
              {categories.map(({ id, name, count, percent, color }) => (
                <li key={id}>
                  <CategoryButton
                    type="button"
                    isActive={id === activeId}
                    aria-pressed={id === selectedId}
                    aria-label={t('my.activity.category.itemLabel', {
                      name,
                      count,
                      percent,
                    })}
                    onClick={() => {
                      if (id !== selectedId) {
                        trackPostHogEvent('reading_category_selected', {
                          ...viewMonth,
                          category_index: id,
                        });
                        trackReadingActivityInteraction('카테고리 선택');
                      }
                      setSelectedId(id === selectedId ? null : id);
                    }}
                    // 화면 폭과 관계없이 마우스를 올리면 강조한다.
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse') setHoveredId(id);
                    }}
                    onFocus={isMobile ? undefined : () => setHoveredId(id)}
                    onBlur={isMobile ? undefined : () => setHoveredId(null)}
                  >
                    <ColorDot color={color} />
                    <CategoryName isActive={id === activeId}>
                      {name}
                    </CategoryName>
                    <CategoryCount>
                      {t('my.activity.category.count', { count })}
                    </CategoryCount>
                    <CategoryPercent>{percent}%</CategoryPercent>
                  </CategoryButton>
                </li>
              ))}
            </CategoryList>
          </>
        )}
      </Container>
    </ActivityBlock>
  );
};

export default ReadCategoryStats;

// 모바일·태블릿은 카테고리 이름이 잘리지 않도록 도넛 아래에 목록을 둔다.
const Container = styled.div<{ isMobile: boolean }>`
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 16px;

  display: flex;
  gap: 16px;
  flex: 1;
  flex-direction: ${({ isMobile }) => (isMobile ? 'column' : 'row')};
  align-items: ${({ isMobile }) => (isMobile ? 'stretch' : 'center')};
`;

const Message = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;

// 글자가 커지면 가운데 숫자가 넘치지 않도록 도넛도 함께 키운다.
// 가운데 숫자와 같은 글꼴의 줄 높이(lh)로 크기를 잡아, 구버전 Android 앱(textZoom)에서도 숫자를 따라 커지게 한다.
// rem은 그 앱에서 확대 전 값으로 계산돼 도넛만 그대로 남았다.
const DonutChart = styled.div<{ segments: string }>`
  position: relative;
  width: 120px;
  width: max(120px, calc(5.5lh));
  height: 120px;
  height: max(120px, calc(5.5lh));
  border-radius: 50%;

  flex-shrink: 0;
  align-self: center;

  background: conic-gradient(${({ segments }) => segments});
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const DonutCenter = styled.div`
  position: absolute;
  border-radius: 50%;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.white};

  inset: 20%;
`;

const DonutValue = styled.strong`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const DonutCaption = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const CategoryList = styled.ul`
  min-width: 0;
  margin: 0;
  padding: 0;

  display: flex;
  flex: 1;
  flex-direction: column;

  list-style: none;
`;

const CategoryButton = styled.button<{ isActive: boolean }>`
  width: 100%;
  padding: 8px;
  border: none;
  border-radius: 8px;

  display: flex;
  gap: 8px;
  align-items: center;

  background-color: ${({ isActive, theme }) =>
    isActive ? theme.colors.backgroundHover : 'transparent'};
  text-align: left;

  cursor: pointer;
`;

const ColorDot = styled.span<{ color: string }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;

  flex-shrink: 0;

  background-color: ${({ color }) => color};
`;

const CategoryName = styled.span<{ isActive: boolean }>`
  overflow: hidden;
  min-width: 0;

  flex: 1;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ isActive, theme }) =>
    isActive ? theme.fonts.t4Bold : theme.fonts.t4Regular};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const CategoryCount = styled.span`
  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;

const CategoryPercent = styled.strong`
  min-width: 36px;

  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Bold};
  text-align: right;
`;
