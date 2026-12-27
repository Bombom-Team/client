import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  CircleQuestionMark,
  Flag,
  Gift,
  Newspaper,
  NotebookPen,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import HubMenuItem from './HubMenuItem';
import HubMenuSection from './HubMenuSection';
import HubProfile from './HubProfile';
import ReadingStatsCard from './ReadingStatsCard';
import SubscriptionEmailCard from './SubscriptionEmailCard';
import { queries } from '@/apis/queries';
import { useIsChallengeAvailable } from '@/hooks/useIsChallengeAvailable';
import { useLocale } from '@/libs/i18n/useLocale';
import { useFeatureFlagVariant } from '@/libs/posthog/useFeatureFlagVariant';
import type { UserProfile } from '@/types/me';

interface HubMemberSummaryProps {
  userProfile: UserProfile;
}

// 로그인한 회원에게만 보이는 영역. 회원 API를 부르는 조회를 이 안에 모아 비로그인에서는 요청하지 않는다.
const HubMemberSummary = ({ userProfile }: HubMemberSummaryProps) => {
  const { t } = useTranslation();
  const language = useLocale();
  const isChallengeAvailable = useIsChallengeAvailable();
  // 실험: test는 읽기 활동 카드 외에 '나의 활동' 첫 항목으로도 들어갈 수 있다
  const isReadingActivityMenuVisible =
    useFeatureFlagVariant('my-page-reading-activity-menu') === 'test';
  const { data: highlightStatistics } = useQuery(
    queries.highlightStatisticsNewsletter(),
  );
  const { data: subscriptions } = useQuery(
    queries.mySubscriptions.list({ language }),
  );

  return (
    <>
      <SummaryWrapper>
        <HubProfile userProfile={userProfile} />
        <SubscriptionEmailCard email={userProfile.email} />
        <ReadingStatsCard />
      </SummaryWrapper>

      <HubMenuSection title={t('my.hub.sections.reading')}>
        <HubMenuItem
          to="/memo"
          section="memo"
          icon={NotebookPen}
          label={t('my.hub.menu.memo')}
          value={highlightStatistics?.totalCount.toLocaleString(language)}
        />
        <HubMenuItem
          to="/my/newsletters"
          section="subscriptions"
          icon={Newspaper}
          label={t('my.tabs.newsletters')}
          value={subscriptions?.length.toLocaleString(language)}
        />
        <HubMenuItem
          to="/guide"
          section="guide"
          icon={CircleQuestionMark}
          label={t('my.hub.menu.guide')}
        />
      </HubMenuSection>

      <HubMenuSection title={t('my.hub.sections.activity')}>
        {isReadingActivityMenuVisible && (
          <HubMenuItem
            to="/my/reading-activity"
            section="reading_activity"
            icon={BookOpen}
            label={t('my.tabs.readingActivity')}
          />
        )}
        {isChallengeAvailable && (
          <HubMenuItem
            to="/my/challenges"
            section="challenges"
            icon={Flag}
            label={t('my.tabs.challenges')}
          />
        )}
        <HubMenuItem
          to="/my/rewards"
          section="rewards"
          icon={Gift}
          label={t('my.tabs.rewards')}
        />
      </HubMenuSection>
    </>
  );
};

export default HubMemberSummary;

const SummaryWrapper = styled.div`
  padding-bottom: 24px;

  display: flex;
  gap: 16px;
  flex-direction: column;
`;
