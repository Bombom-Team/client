import { Suspense, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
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
import { padTimeDigit } from '@/utils/time';
import HelpIcon from '#/assets/svg/help.svg';

type RankingTab = 'monthly' | 'streak';

const ReadingKingLeaderboard = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<RankingTab>('monthly');
  const [rankExplainOpened, setRankExplainOpened] = useState(false);
  const [streakInfoOpened, setStreakInfoOpened] = useState(false);
  const countdownRef = useRef<HTMLDivElement>(null);
  const streakInfoRef = useRef<HTMLDivElement>(null);

  const isMonthlyTab = activeTab === 'monthly';
  const { leftTime, isCompleting, isFetching } = useRankingCountdown();

  const openRankExplain = () => setRankExplainOpened(true);
  const closeRankExplain = () => setRankExplainOpened(false);
  const openStreakInfo = () => setStreakInfoOpened(true);
  const closeStreakInfo = () => setStreakInfoOpened(false);

  return (
    <Container>
      <TitleWrapper>
        <TabToggle
          role="tablist"
          aria-label={t('recommend.leaderboard.tabsLabel')}
        >
          <TabButton
            role="tab"
            aria-selected={activeTab === 'monthly'}
            active={activeTab === 'monthly'}
            onClick={() => setActiveTab('monthly')}
          >
            {t('recommend.leaderboard.monthly')}
          </TabButton>
          <TabButton
            role="tab"
            aria-selected={activeTab === 'streak'}
            active={activeTab === 'streak'}
            onClick={() => setActiveTab('streak')}
          >
            {t('recommend.leaderboard.streak')}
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
            >
              {`${padTimeDigit(leftTime.minutes)}:${padTimeDigit(leftTime.seconds)}`}
              <Tooltip
                opened={rankExplainOpened}
                placement="bottom"
                anchorRef={countdownRef}
              >
                {t('recommend.leaderboard.monthlyUpdateInfo')}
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
            tabIndex={0}
            aria-label={t('recommend.leaderboard.streakInfoLabel')}
          >
            <HelpIcon width={20} height={20} />
            <Tooltip
              opened={streakInfoOpened}
              placement="bottom"
              anchorRef={streakInfoRef}
            >
              {t('recommend.leaderboard.streakUpdateInfo')}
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
