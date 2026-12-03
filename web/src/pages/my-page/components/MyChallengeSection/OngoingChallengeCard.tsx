import { Flex, Text, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import ProgressBar from '@/components/ProgressBar/ProgressBar';
import type { MyOngoingChallenge } from '@/apis/members/members.api';
import type { Device } from '@bombom/shared/ui-web';
import ChallengeIcon from '#/assets/svg/trophy.svg';

interface OngoingChallengeCardProps {
  challenge: MyOngoingChallenge;
}

const OngoingChallengeCard = ({ challenge }: OngoingChallengeCardProps) => {
  const device = useDevice();
  const {
    title,
    startDate,
    endDate,
    remainingDays,
    progressRate,
    myTeamRank,
    myAttendanceComparison,
  } = challenge;

  const getDeltaPrefix = (value: number) => (value > 0 ? '+' : '');

  return (
    <Container>
      <Body>
        <HeaderZone>
          <TitleRow>
            <IconCircle>
              <ChallengeIcon />
            </IconCircle>
            <ChallengeName>{title}</ChallengeName>
          </TitleRow>
          <Flex align="center" gap={8} wrap="wrap">
            <Text font="t4Regular" color="textSecondary">
              <DatePart>{startDate} ~</DatePart> <DatePart>{endDate}</DatePart>
            </Text>
            <DDayBadge>
              <Text font="t3Bold" color="primaryBomBom">
                {(remainingDays ?? 0) <= 0
                  ? '오늘 종료'
                  : `${remainingDays ?? 0}일 남음`}
              </Text>
            </DDayBadge>
          </Flex>
          <ProgressRow>
            <ProgressBarWrapper>
              <ProgressBar rate={progressRate ?? 0} />
            </ProgressBarWrapper>
            <Text font="t7Bold" color="primaryBomBom">
              {progressRate}%
            </Text>
          </ProgressRow>
        </HeaderZone>

        <StatsZone device={device}>
          <StatCell>
            <CellLabel>
              <Text font="t4Regular" color="textSecondary">
                팀 내 순위
              </Text>
            </CellLabel>
            <RankValue>
              {myTeamRank.rank}
              <RankUnit>위</RankUnit>
              <RankSeparator> / </RankSeparator>
              {myTeamRank.totalMembers}
              <RankUnit>명</RankUnit>
            </RankValue>
          </StatCell>

          <StatCell>
            <CellLabel>
              <Text font="t4Regular" color="textSecondary">
                나의 출석률
              </Text>
            </CellLabel>
            <AttendanceValue>
              {myAttendanceComparison.attendanceRate}
              <AttendanceUnit>%</AttendanceUnit>
            </AttendanceValue>
            <ComparisonRow>
              <Text font="t4Regular" color="textSecondary">
                전체 평균보다{' '}
              </Text>
              <Delta delta={myAttendanceComparison.differencePoint ?? 0}>
                {getDeltaPrefix(myAttendanceComparison.differencePoint ?? 0)}
                {myAttendanceComparison.differencePoint ?? 0}%p
              </Delta>
            </ComparisonRow>
          </StatCell>
        </StatsZone>
      </Body>
    </Container>
  );
};

export default OngoingChallengeCard;

const Container = styled.div`
  overflow: hidden;
  width: 100%;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 16px;

  display: flex;

  box-sizing: border-box;
`;

const IconCircle = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 20%;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryInfo};

  svg path {
    fill: ${({ theme }) => theme.colors.primaryBomBom};
  }
`;

const Body = styled.div`
  min-width: 0;

  display: flex;
  flex: 1;
  flex-direction: column;
`;

const HeaderZone = styled.div`
  padding: 16px 16px 12px;

  display: flex;
  gap: 6px;
  flex-direction: column;
`;

const TitleRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const ChallengeName = styled.h3`
  overflow: hidden;
  margin: 0;

  flex: 1;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Bold};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

/* 날짜가 하이픈에서 끊기지 않고 시작일과 종료일 사이에서만 줄이 바뀐다. */
const DatePart = styled.span`
  white-space: nowrap;
`;

const DDayBadge = styled.div`
  padding: 3px 10px;
  border-radius: 20px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryInfo};
`;

const ProgressRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const ProgressBarWrapper = styled.div`
  min-width: 0;

  flex: 1;
  align-self: center;
`;

const StatsZone = styled.div<{ device: Device }>`
  border-top: 1px solid ${({ theme }) => theme.colors.dividers};
  display: grid;

  ${({ device, theme }) =>
    device === 'pc'
      ? `
          grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
          & > *:nth-child(2) { order: 3; }
          & > *:nth-child(3) { order: 2; }
          & > *:nth-child(4) { order: 4; }

          & > * {
            position: relative;
            padding: 14px 20px 18px;
          }

          & > *:not(:last-child)::after {
            content: '';
            position: absolute;
            top: 50%;
            right: 0;
            width: 1px;
            height: 48px;
            transform: translateY(-50%);
            background-color: ${theme.colors.dividers};
          }
        `
      : `
          grid-template-columns: repeat(auto-fit, minmax(0, 1fr));

          & > * {
            padding: 12px 16px 14px;
          }

          & > *:nth-child(-n+2) {
            border-bottom: 1px solid ${theme.colors.dividers};
          }
          & > *:nth-child(odd) {
            border-right: 1px solid ${theme.colors.dividers};
          }
        `}
`;

const StatCell = styled.div`
  display: flex;
  gap: 2px;
  flex-direction: column;
`;

const CellLabel = styled.div`
  display: flex;
  gap: 3px;
  align-items: center;

  svg path {
    fill: ${({ theme }) => theme.colors.icons};
  }
`;

const RankValue = styled.span`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
  white-space: nowrap;
`;

const RankUnit = styled.span`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const RankSeparator = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const AttendanceValue = styled.span`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
  white-space: nowrap;
`;

const AttendanceUnit = styled.span`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const ComparisonRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
`;

const Delta = styled.span<{ delta: number }>`
  color: ${({ delta, theme }) => {
    if (delta > 0) return theme.colors.primaryBomBom;
    if (delta < 0) return theme.colors.info;
    return theme.colors.textSecondary;
  }};
  font: ${({ theme }) => theme.fonts.t5Bold};
  white-space: nowrap;
`;
