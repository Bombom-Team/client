import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MY_PAGE_ICON_STROKE_WIDTH } from '../../constants/icon';
import { queries } from '@/apis/queries';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

// 연속 읽기 일수와 보호막 수만 쓰므로 최근 하루치만 받는다
const RECENT_STREAK_DAYS = 1;
const EMPTY_VALUE = '-';

const ReadingStatsCard = () => {
  const { t } = useTranslation();
  const { data: recentStreak } = useQuery(
    queries.recentStreak({ days: RECENT_STREAK_DAYS }),
  );
  const { data: monthlyRank } = useQuery(queries.myMonthlyReadingRank());

  const handleClick = () => {
    trackEvent({
      category: 'ReadingActivity',
      action: '읽기 활동 진입',
      label: '마이페이지',
    });
    // 같은 화면의 '내 읽기 활동' 메뉴(trigger: 'link')와 어느 쪽으로 더 들어오는지 비교하려고 나눈다
    trackPostHogEvent('navigation_clicked', {
      section: 'reading_activity',
      location: 'menu',
      trigger: 'card',
    });
  };

  const stats = [
    {
      key: 'streak',
      label: t('my.hub.stats.streak'),
      value: recentStreak
        ? t('my.hub.stats.days', { count: recentStreak.dayCount })
        : EMPTY_VALUE,
      isHighlighted: true,
    },
    {
      key: 'monthlyRead',
      label: t('my.hub.stats.monthlyRead'),
      value: monthlyRank
        ? t('my.hub.stats.count', { count: monthlyRank.monthlyReadCount })
        : EMPTY_VALUE,
      isHighlighted: false,
    },
    {
      key: 'shield',
      label: t('my.hub.stats.shield'),
      value: recentStreak
        ? t('my.hub.stats.count', {
            count: recentStreak.streakShield.remainingCount,
          })
        : EMPTY_VALUE,
      isHighlighted: false,
    },
  ];

  return (
    <Container
      ref={observeExposure('my_page_section_viewed', {
        section: 'reading_activity',
      })}
      to="/my/reading-activity"
      onClick={handleClick}
    >
      <StatList>
        {stats.map(({ key, label, value, isHighlighted }) => (
          <StatItem key={key}>
            {/* dl은 dt가 먼저 와야 해서, 값을 위에 보이게 하는 것은 column-reverse가 맡는다 */}
            <StatLabel>{label}</StatLabel>
            <StatValue isHighlighted={isHighlighted}>{value}</StatValue>
          </StatItem>
        ))}
      </StatList>
      <ChevronRight
        size={20}
        strokeWidth={MY_PAGE_ICON_STROKE_WIDTH}
        aria-hidden
      />
    </Container>
  );
};

export default ReadingStatsCard;

const Container = styled(Link)`
  padding: 20px 12px 20px 0;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 16px;

  display: flex;
  align-items: center;

  color: ${({ theme }) => theme.colors.icons};

  -webkit-tap-highlight-color: transparent;

  text-decoration: none;
  transition: background-color 0.2s ease;

  &:active {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

// dl·dd의 브라우저 기본 여백을 없애 값과 라벨을 같은 가운데에 맞춘다
const StatList = styled.dl`
  margin: 0;

  display: grid;
  flex: 1;

  grid-template-columns: repeat(3, 1fr);
`;

const StatItem = styled.div`
  display: flex;
  gap: 4px;
  flex-direction: column-reverse;
  align-items: center;
`;

const StatValue = styled.dd<{ isHighlighted: boolean }>`
  margin: 0;

  color: ${({ isHighlighted, theme }) =>
    isHighlighted ? theme.colors.primaryBomBom : theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t8Bold};

  font-variant-numeric: tabular-nums;
`;

const StatLabel = styled.dt`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;
