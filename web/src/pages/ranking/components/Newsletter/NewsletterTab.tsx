import { useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import AgeGateModal from './AgeGateModal';
import AgeGroupChips from './AgeGroupChips';
import NewsletterRankingItem from './NewsletterRankingItem';
import NewsletterRankingSkeleton from './NewsletterRankingSkeleton';
import { useNewsletterAgeAccess } from '../../hooks/useNewsletterAgeAccess';
import { useNewsletterSubscribe } from '../../hooks/useNewsletterSubscribe';
import RankingCaption from '../RankingCaption';
import RankingEmpty from '../RankingEmpty';
import RankingLoadError from '../RankingLoadError';
import RankingNote from '../RankingNote';
import UnderlineTabs from '../UnderlineTabs';
import { queries } from '@/apis/queries';
import { NEWSLETTER_RANKING_MAX_RANK } from '@/constants/ranking';
import { useAuth } from '@/contexts/AuthContext';
import { useSearchParamState } from '@/hooks/useSearchParamState';
import { trackRankingTabClick } from '@/libs/googleAnalytics/rankingAnalytics';
import { useLocale } from '@/libs/i18n/useLocale';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import type { NewsletterSort, RankingSearch } from '../../types/rankingSearch';
import type {
  NewsletterRankingAgeGroup,
  NewsletterRankingSort,
} from '@/apis/newsletters/newsletters.api';

const SORTS = [
  'subscribers',
  'read-rate',
] as const satisfies readonly NewsletterSort[];

const DEFAULT_SORT: NewsletterSort = 'subscribers';

const SORT_PARAMS: Record<NewsletterSort, NewsletterRankingSort> = {
  subscribers: 'SUBSCRIBER_COUNT',
  'read-rate': 'READ_RATE',
};

const SORT_METRICS = {
  subscribers: 'subscriber_count',
  'read-rate': 'read_rate',
} as const satisfies Record<NewsletterSort, string>;

const NewsletterTab = () => {
  const { t } = useTranslation();
  const language = useLocale();
  const { isLoggedIn } = useAuth();
  const ageAccess = useNewsletterAgeAccess();
  const subscribeNewsletter = useNewsletterSubscribe();
  const [sortParam, setSortParam] = useSearchParamState<NewsletterSort>('sort');
  const [ageParam, setAgeParam] =
    useSearchParamState<NonNullable<RankingSearch['age']>>('age');
  const {
    modalRef: gateModalRef,
    isOpen: isGateOpen,
    openModal: openGateModal,
    closeModal: closeGateModal,
  } = useModal();

  const selectedSort = sortParam ?? DEFAULT_SORT;
  const sort = SORT_PARAMS[selectedSort];
  // 볼 수 없는 사람이 연령별 주소로 들어와도 전체 순위를 보여 준다.
  const ageGroup: NewsletterRankingAgeGroup =
    ageAccess === 'allowed' ? (ageParam ?? 'ALL') : 'ALL';
  const isWaitingForAccess = ageAccess === 'loading' && ageParam !== null;

  const { data, isPending, refetch } = useQuery({
    ...queries.newsletterRanking({
      sort,
      ageGroup,
      language,
      limit: NEWSLETTER_RANKING_MAX_RANK,
    }),
    enabled: !isWaitingForAccess,
  });

  useTrackedView('leaderboard_viewed', { metric: SORT_METRICS[selectedSort] });

  const handleSortSelect = (nextSort: NewsletterSort) => {
    if (nextSort === selectedSort) return;

    const metric = SORT_METRICS[nextSort];
    trackPostHogEvent('leaderboard_tab_changed', { metric });
    trackRankingTabClick(metric);
    setSortParam(nextSort === DEFAULT_SORT ? null : nextSort);
  };

  const handleAgeGroupSelect = (nextAgeGroup: NewsletterRankingAgeGroup) => {
    // 고른 연령대는 주소에 먼저 남긴다. 로그인하거나 생년월일을 등록하고 돌아오면 그 순위가 바로 열린다.
    setAgeParam(nextAgeGroup === 'ALL' ? null : nextAgeGroup);
    if (nextAgeGroup !== 'ALL' && ageAccess !== 'allowed') {
      if (ageAccess !== 'loading') openGateModal();
      return;
    }

    trackPostHogEvent('ranking_age_group_changed', {
      is_all: nextAgeGroup === 'ALL',
    });
  };

  const handleLaterClick = () => {
    setAgeParam(null);
    closeGateModal();
  };

  return (
    <Container>
      <UnderlineTabs
        label={t('ranking.newsletter.sortTabsLabel')}
        options={SORTS.map((value) => ({
          value,
          label: t(`ranking.newsletter.sort.${SORT_PARAMS[value]}`),
        }))}
        selectedValue={selectedSort}
        onSelect={handleSortSelect}
      />
      <AgeGroupChips
        selectedAgeGroup={ageGroup}
        isAgeLocked={ageAccess !== 'allowed'}
        onSelect={handleAgeGroupSelect}
      />
      <RankingCaption>
        {ageGroup === 'ALL'
          ? t(`ranking.newsletter.allCaption.${sort}`)
          : t(`ranking.newsletter.ageCaption.${sort}`, {
              age: t(`ranking.newsletter.age.${ageGroup}`),
            })}
      </RankingCaption>

      {isPending && <NewsletterRankingSkeleton />}
      {!isPending && !data && <RankingLoadError onRetry={refetch} />}
      {data?.data.length === 0 && (
        <RankingEmpty message={t('ranking.status.emptyNewsletter')} />
      )}
      {data && data.data.length > 0 && (
        <RankList>
          {data.data.map((newsletter) => (
            <NewsletterRankingItem
              key={newsletter.newsletterId}
              newsletter={newsletter}
              onSubscribe={subscribeNewsletter}
            />
          ))}
        </RankList>
      )}
      {sort === 'READ_RATE' && (
        <RankingNote>{t('ranking.newsletter.readRateNote')}</RankingNote>
      )}

      <AgeGateModal
        modalRef={gateModalRef}
        isOpen={isGateOpen}
        closeModal={closeGateModal}
        isLoggedIn={isLoggedIn}
        onLaterClick={handleLaterClick}
      />
    </Container>
  );
};

export default NewsletterTab;

const Container = styled.div`
  display: flex;
  gap: 12px;
  flex-direction: column;
`;

const RankList = styled.ol`
  display: flex;
  flex-direction: column;
`;
