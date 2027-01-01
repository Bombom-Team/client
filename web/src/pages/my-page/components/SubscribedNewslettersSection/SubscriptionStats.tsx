import styled from '@emotion/styled';
import { Archive, NotebookPen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MY_PAGE_ICON_STROKE_WIDTH } from '../../constants/icon';

const ICON_SIZE = 14;

interface SubscriptionStatsProps {
  articleCount: number;
  highlightCount: number;
}

// 구독을 정리할 때 판단할 수 있도록 보관함·하이라이트 수를 보여 준다. 0인 값은 표시하지 않는다
const SubscriptionStats = ({
  articleCount,
  highlightCount,
}: SubscriptionStatsProps) => {
  const { t } = useTranslation();

  if (articleCount === 0 && highlightCount === 0) return null;

  return (
    <Container>
      {articleCount > 0 && (
        <Stat
          aria-label={t('my.subscriptions.stats.article', {
            count: articleCount,
          })}
        >
          <Archive
            size={ICON_SIZE}
            strokeWidth={MY_PAGE_ICON_STROKE_WIDTH}
            aria-hidden
          />
          {articleCount.toLocaleString()}
        </Stat>
      )}
      {highlightCount > 0 && (
        <Stat
          aria-label={t('my.subscriptions.stats.highlight', {
            count: highlightCount,
          })}
        >
          <NotebookPen
            size={ICON_SIZE}
            strokeWidth={MY_PAGE_ICON_STROKE_WIDTH}
            aria-hidden
          />
          {highlightCount.toLocaleString()}
        </Stat>
      )}
    </Container>
  );
};

export default SubscriptionStats;

const Container = styled.div`
  display: flex;
  gap: 12px;
`;

const Stat = styled.span`
  display: inline-flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};

  font-variant-numeric: tabular-nums;
`;
