import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  Container,
  InfoWrapper,
  MyRankInfo,
  MyRankLabel,
  MyRankValue,
  MyReadValue,
  NameWrapper,
  ProgressBox,
  ProgressLabel,
} from './MyRank.styles';
import { queries } from '@/apis/queries';
import LeagueGem from '@/components/LeagueGem/LeagueGem';
import ProgressBar from '@/components/ProgressBar/ProgressBar';
import UserBadgeInfo from '@/components/UserBadgeInfo/UserBadgeInfo';
import { useLeagueName } from '@/hooks/useLeagueName';
import { observeExposure } from '@/libs/posthog/exposure';
import { calculateRate } from '@/utils/math';
import type { LeagueRecord } from '@/apis/league/league.api';

interface LeagueMyRankProps {
  nickname: string;
  // 아직 이번 주에 읽지 않아 리그에 없으면 null이다.
  record: LeagueRecord | null;
  onMyLeagueClick: () => void;
}

const LeagueMyRank = ({
  nickname,
  record,
  onMyLeagueClick,
}: LeagueMyRankProps) => {
  const { t } = useTranslation();
  const { getLeagueName } = useLeagueName();
  // 배지는 독서왕 탭의 내 순위 응답에 함께 들어 있다.
  const { data: monthlyRank } = useQuery(queries.myMonthlyReadingRank());

  if (!record)
    return (
      <Container
        ref={observeExposure('my_rank_viewed', {
          metric: 'league',
          data_state: 'no_rank',
        })}
      >
        <EmptyTitle>{t('ranking.league.join.memberTitle')}</EmptyTitle>
        <ProgressLabel>
          {t('ranking.league.join.memberDescription')}
        </ProgressLabel>
      </Container>
    );

  const { tier, rank, score, xpToPromotion } = record;
  const league = getLeagueName(tier);

  return (
    <Container
      ref={observeExposure('my_rank_viewed', {
        metric: 'league',
        data_state: 'ready',
      })}
      aria-label={t('recommend.leaderboard.my.leagueSummary', {
        league,
        rank,
        score,
      })}
    >
      <MyRankInfo>
        <InfoWrapper>
          <NameWrapper>
            <MyRankLabel>
              {t('recommend.leaderboard.my.nickname', { nickname })}
            </MyRankLabel>
            <UserBadgeInfo badges={monthlyRank?.badges} />
          </NameWrapper>
          <MyLeagueButton
            type="button"
            aria-label={t('recommend.leaderboard.my.viewLeague', { league })}
            onClick={onMyLeagueClick}
          >
            <LeagueGem tier={tier} size={24} />
            {league}
            <ChevronIcon direction="right" width={16} height={16} />
          </MyLeagueButton>
        </InfoWrapper>
        <InfoWrapper>
          <MyRankValue>
            {t('recommend.leaderboard.my.rank', { rank })}
          </MyRankValue>
          <MyReadValue>{score} XP</MyReadValue>
        </InfoWrapper>
      </MyRankInfo>

      {/* 다이아몬드는 더 올라갈 리그가 없어 막대를 두지 않는다. */}
      {xpToPromotion !== null && (
        <ProgressBox>
          <InfoWrapper>
            <ProgressLabel>
              {xpToPromotion > 0
                ? t('recommend.leaderboard.my.toPromotion')
                : t('recommend.leaderboard.my.inPromotionZone')}
            </ProgressLabel>
            {xpToPromotion > 0 && (
              <ProgressLabel>
                {t('recommend.leaderboard.my.collectXp', {
                  xp: xpToPromotion,
                })}
              </ProgressLabel>
            )}
          </InfoWrapper>
          <ProgressBar
            rate={
              xpToPromotion > 0
                ? calculateRate(score, score + xpToPromotion)
                : 100
            }
          />
        </ProgressBox>
      )}
    </Container>
  );
};

export default LeagueMyRank;

const EmptyTitle = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Bold};
`;

/* 배지가 많아 다음 줄로 내려가도 오른쪽 끝에 붙인다. */
const MyLeagueButton = styled.button`
  min-height: 32px;
  margin-left: auto;
  padding: 4px 8px 4px 4px;
  border-radius: 16px;
  box-shadow: 0 1px 2px rgb(0 0 0 / 6%);

  display: inline-flex;
  gap: 4px;
  align-items: center;

  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t4Bold};

  cursor: pointer;
`;
