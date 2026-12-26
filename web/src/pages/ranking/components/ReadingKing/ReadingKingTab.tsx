import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import MonthlyRanking from './MonthlyRanking';
import RookieRanking from './RookieRanking';
import StreakRanking from './StreakRanking';
import YearlyRanking from './YearlyRanking';
import UnderlineTabs from '../UnderlineTabs';
import { useSearchParamState } from '@/hooks/useSearchParamState';
import { trackRankingTabClick } from '@/libs/googleAnalytics/rankingAnalytics';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import type { ReadingKingType } from '../../types/rankingSearch';

const READING_KING_TYPES = [
  'monthly',
  'streak',
  'rookie',
  'yearly',
] as const satisfies readonly ReadingKingType[];

const DEFAULT_TYPE: ReadingKingType = 'monthly';

const ReadingKingTab = () => {
  const { t } = useTranslation();
  const [typeParam, setTypeParam] =
    useSearchParamState<ReadingKingType>('type');
  const selectedType = typeParam ?? DEFAULT_TYPE;

  useTrackedView('leaderboard_viewed', { metric: selectedType });

  const handleTypeSelect = (type: ReadingKingType) => {
    if (type === selectedType) return;

    trackPostHogEvent('leaderboard_tab_changed', { metric: type });
    trackRankingTabClick(type);
    setTypeParam(type === DEFAULT_TYPE ? null : type);
  };

  return (
    <Container>
      <UnderlineTabs
        label={t('ranking.readingKing.tabsLabel')}
        options={READING_KING_TYPES.map((type) => ({
          value: type,
          label: t(`ranking.readingKing.tabs.${type}`),
        }))}
        selectedValue={selectedType}
        onSelect={handleTypeSelect}
      />
      {selectedType === 'monthly' && <MonthlyRanking />}
      {selectedType === 'streak' && <StreakRanking />}
      {selectedType === 'rookie' && <RookieRanking />}
      {selectedType === 'yearly' && <YearlyRanking />}
    </Container>
  );
};

export default ReadingKingTab;

const Container = styled.div`
  display: flex;
  gap: 12px;
  flex-direction: column;
`;
