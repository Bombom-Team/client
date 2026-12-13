import { useDevice } from '@bombom/shared/ui-web';
import { Suspense, useRef, useState } from 'react';
import MonthlyRankingContent from './MonthlyRankingContent';
import {
  Container,
  Countdown,
  CountdownLoadingDots,
  CountdownWrapper,
  InfoIcon,
  TabButton,
  TabToggle,
  TitleWrapper,
} from './ReadingKingLeaderboard.styles';
import ReadingKingLeaderboardSkeleton from './ReadingKingLeaderboardSkeleton';
import StreakRankingContent from './StreakRankingContent';
import { useRankingCountdown } from './useRankingCountdown';
import Tooltip from '@/components/Tooltip/Tooltip';
import { useImpressionOnce } from '@/hooks/useImpressionOnce';
import {
  trackRankingImpression,
  trackRankingItemClick,
  trackRankingTabClick,
} from '@/libs/googleAnalytics/rankingAnalytics';
import { padTimeDigit } from '@/utils/time';
import HelpIcon from '#/assets/svg/help.svg';

type RankingTab = 'monthly' | 'streak';

const RANKING_IMPRESSION_THRESHOLD = 0.5;

const ReadingKingLeaderboard = () => {
  const device = useDevice();
  const [activeTab, setActiveTab] = useState<RankingTab>('monthly');
  const [rankExplainOpened, setRankExplainOpened] = useState(false);
  const [streakInfoOpened, setStreakInfoOpened] = useState(false);
  const countdownRef = useRef<HTMLDivElement>(null);
  const streakInfoRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLElement>(null);

  const isMonthlyTab = activeTab === 'monthly';
  const { leftTime, isCompleting, isFetching } = useRankingCountdown();

  const openRankExplain = () => setRankExplainOpened(true);
  const closeRankExplain = () => setRankExplainOpened(false);
  const openStreakInfo = () => setStreakInfoOpened(true);
  const closeStreakInfo = () => setStreakInfoOpened(false);

  useImpressionOnce({
    targetRef: containerRef,
    threshold: RANKING_IMPRESSION_THRESHOLD,
    onImpression: () => trackRankingImpression(device),
  });

  const handleTabClick = (tab: RankingTab) => {
    if (tab === activeTab) return;

    setActiveTab(tab);
    trackRankingTabClick(tab);
  };

  return (
    <Container ref={containerRef}>
      <TitleWrapper>
        <TabToggle role="tablist" aria-label="독서왕 랭킹 유형 선택">
          <TabButton
            role="tab"
            aria-selected={activeTab === 'monthly'}
            active={activeTab === 'monthly'}
            onClick={() => handleTabClick('monthly')}
          >
            이달의 독서왕
          </TabButton>
          <TabButton
            role="tab"
            aria-selected={activeTab === 'streak'}
            active={activeTab === 'streak'}
            onClick={() => handleTabClick('streak')}
          >
            연속 독서왕
          </TabButton>
        </TabToggle>
        {isMonthlyTab ? (
          <CountdownWrapper>
            <Countdown
              ref={countdownRef}
              onMouseEnter={openRankExplain}
              onMouseLeave={closeRankExplain}
              onFocus={openRankExplain}
              onBlur={closeRankExplain}
              onClick={() => trackRankingItemClick('refresh_info')}
            >
              {`${padTimeDigit(leftTime.minutes)}:${padTimeDigit(leftTime.seconds)}`}
              <Tooltip
                opened={rankExplainOpened}
                placement="bottom"
                anchorRef={countdownRef}
              >
                순위는 10분마다 갱신됩니다.
              </Tooltip>
            </Countdown>
            {(isFetching || isCompleting) && <CountdownLoadingDots />}
          </CountdownWrapper>
        ) : (
          <InfoIcon
            ref={streakInfoRef}
            onMouseEnter={openStreakInfo}
            onMouseLeave={closeStreakInfo}
            onFocus={openStreakInfo}
            onBlur={closeStreakInfo}
            onClick={() => trackRankingItemClick('streak_info')}
            tabIndex={0}
            aria-label="연속 독서왕 순위 안내"
          >
            <HelpIcon width={20} height={20} />
            <Tooltip
              opened={streakInfoOpened}
              placement="bottom"
              anchorRef={streakInfoRef}
            >
              매일 자정에 업데이트됩니다.
            </Tooltip>
          </InfoIcon>
        )}
      </TitleWrapper>

      {isMonthlyTab ? (
        <Suspense fallback={<ReadingKingLeaderboardSkeleton />}>
          <MonthlyRankingContent />
        </Suspense>
      ) : (
        <Suspense fallback={<ReadingKingLeaderboardSkeleton />}>
          <StreakRankingContent />
        </Suspense>
      )}
    </Container>
  );
};

export default ReadingKingLeaderboard;
