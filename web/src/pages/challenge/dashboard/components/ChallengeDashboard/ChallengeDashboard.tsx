import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { observeExposure } from '@/libs/posthog/exposure';
import {
  APP_FONT_SCALE_VARIABLE,
  scaleByAppFontScale,
} from '@/libs/webview/appFontScale';
import { useChallengeDashboardData } from '@/pages/challenge/dashboard/hooks/useChallengeDashboardData';
import { formatDate } from '@/utils/date';
import type { GetChallengesTeamsProgressResponse } from '@/apis/challenge/challenge.api';
import type { DailyStatus } from '@/pages/challenge/dashboard/types/dailyStatus';
import ShieldIcon from '#/assets/svg/shield.svg';
import SproutIcon from '#/assets/svg/sprout.svg';

const HOLIDAY_SHIELD_IMAGE_SRC = '/assets/png/holiday-shield.png';

const getStatusIcon = (status?: DailyStatus) => {
  if (status === 'COMPLETE') {
    return <SproutIcon width={20} height={14} aria-hidden />;
  }

  if (status === 'SHIELD') {
    return <ShieldIcon width={24} height={24} aria-hidden />;
  }

  if (status === 'HOLIDAY_SHIELD') {
    return (
      <HolidayShieldImage src={HOLIDAY_SHIELD_IMAGE_SRC} alt="공휴일 쉴드" />
    );
  }

  return null;
};

interface ChallengeDashboardProps {
  nickName?: string;
  data: GetChallengesTeamsProgressResponse;
}

const ChallengeDashboard = ({ nickName, data }: ChallengeDashboardProps) => {
  const device = useDevice();
  const isMobile = device === 'mobile';
  const { dateRange, memberRows } = useChallengeDashboardData(data);

  return (
    <Container
      ref={observeExposure('challenge_progress_viewed', {
        section: 'progress',
      })}
    >
      <TableWrapper isMobile={isMobile}>
        <Table isMobile={isMobile}>
          <thead>
            <HeaderRow>
              <HeaderCell>참가자</HeaderCell>
              {dateRange.map((date, index) => (
                <HeaderCell
                  key={formatDate(date, '-')}
                  isWeekDivider={(index + 1) % 5 === 0}
                >
                  {formatDate(date).split('.').slice(1).map(Number).join('/')}
                </HeaderCell>
              ))}
              <HeaderCell>합계</HeaderCell>
              <HeaderCell>달성률</HeaderCell>
            </HeaderRow>
          </thead>
          <tbody>
            {memberRows.map(
              ({
                member,
                progressMap,
                completedCount,
                isSurvived,
                achievementRate,
              }) => {
                const isMine = !!nickName && member.nickname === nickName;

                return (
                  <BodyRow
                    key={member.memberId}
                    isMine={isMine}
                    isMobile={isMobile}
                  >
                    <NameCell isSurvived={isSurvived} isMobile={isMobile}>
                      <NameContent>
                        <NameText title={member.nickname}>
                          {member.nickname}
                        </NameText>
                        {!isSurvived && <FailBadge>🚫</FailBadge>}
                      </NameContent>
                    </NameCell>
                    {dateRange.map((date, index) => {
                      const dateKey = formatDate(date, '-');
                      const status = progressMap.get(dateKey);
                      return (
                        <BodyCell
                          key={`${member.memberId}-${dateKey}`}
                          isSurvived={isSurvived}
                          isWeekDivider={(index + 1) % 5 === 0}
                        >
                          {getStatusIcon(status)}
                        </BodyCell>
                      );
                    })}
                    <SummaryCell isSurvived={isSurvived} isMobile={isMobile}>
                      {completedCount}
                    </SummaryCell>
                    <RateCell isSurvived={isSurvived} isMobile={isMobile}>
                      {isSurvived ? `${achievementRate.toFixed(1)}%` : '탈락'}
                    </RateCell>
                  </BodyRow>
                );
              },
            )}
          </tbody>
        </Table>
      </TableWrapper>
    </Container>
  );
};

export default ChallengeDashboard;

const Container = styled.section`
  width: 100%;

  display: flex;
  flex-direction: column;
`;

const TableWrapper = styled.div<{ isMobile: boolean }>`
  width: 100%;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: ${({ isMobile }) => (isMobile ? '12px' : '0')};

  background: ${({ theme }) => theme.colors.white};

  overflow-x: auto;
`;

// 고정 열을 유지하는 최대 글자 배율과, 고정을 풀 때 쓰는 화면보다 충분히 큰 거리.
const STICKY_MAX_FONT_SCALE = 1.5;
const STICKY_OFF_DISTANCE = '9999px';

const Table = styled.table<{ isMobile: boolean }>`
  /* 칸 폭이 고정이면 글자가 커질 때 넘치므로 앱 글자 배율만큼 넓힌다. */
  --name-col-width: ${scaleByAppFontScale(78)};
  --date-col-width: ${({ isMobile }) => scaleByAppFontScale(isMobile ? 36 : 28)};
  --summary-col-width: ${scaleByAppFontScale(28)};
  --rate-col-width: ${scaleByAppFontScale(44)};

  /*
   * 앱에서 글자를 1.5배보다 크게 키우면 고정 열이 화면을 거의 다 차지해 날짜 칸이 보이지 않는다.
   * 그때는 이 값이 큰 음수가 되어 합계·달성률 열이 화면 오른쪽에 붙지 않고 표와 함께 스크롤된다.
   * 1.5배 이하에서는 0px이라 이전처럼 고정된다.
   */
  --summary-sticky-offset: clamp(
    -${STICKY_OFF_DISTANCE},
    calc((${STICKY_MAX_FONT_SCALE} - var(${APP_FONT_SCALE_VARIABLE}, 1)) * ${STICKY_OFF_DISTANCE} * 100),
    0px
  );

  width: 100%;
  min-width: ${({ isMobile }) => scaleByAppFontScale(isMobile ? 840 : 720)};

  table-layout: fixed;
`;

const HeaderRow = styled.tr``;

const HeaderCell = styled.th<{ isWeekDivider?: boolean }>`
  width: var(--date-col-width);
  padding: 6px 4px;
  border-right: ${({ isWeekDivider, theme }) =>
    isWeekDivider
      ? `2px solid ${theme.colors.disabledText}`
      : `1px solid ${theme.colors.dividers}`};
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  text-align: center;
  white-space: nowrap;

  &:first-of-type {
    width: var(--name-col-width);
  }

  &:nth-last-of-type(2) {
    width: var(--summary-col-width);
  }

  &:last-of-type {
    width: var(--rate-col-width);
    border-right: none;
  }
`;

const BodyRow = styled.tr<{ isMine: boolean; isMobile: boolean }>`
  ${({ isMine, isMobile, theme }) =>
    isMine &&
    (isMobile
      ? `
    & > td {
      box-shadow: inset 0 2px 0 ${theme.colors.primaryBomBom},
        inset 0 -2px 0 ${theme.colors.primaryBomBom};
    }

    & > td:first-of-type {
      box-shadow: inset 2px 0 0 ${theme.colors.primaryBomBom},
        inset 0 2px 0 ${theme.colors.primaryBomBom},
        inset 0 -2px 0 ${theme.colors.primaryBomBom};
    }

    & > td:last-of-type {
      box-shadow: inset -2px 0 0 ${theme.colors.primaryBomBom},
        inset 0 2px 0 ${theme.colors.primaryBomBom},
        inset 0 -2px 0 ${theme.colors.primaryBomBom};
    }
  `
      : `
    & > td {
      border-top: 2px solid ${theme.colors.primaryBomBom};
      border-bottom: 2px solid ${theme.colors.primaryBomBom};
    }

    & > td:first-of-type {
      border-left: 2px solid ${theme.colors.primaryBomBom};
    }

    & > td:last-of-type {
      border-right: 2px solid ${theme.colors.primaryBomBom};
    }
  `)}
`;

const BodyCell = styled.td<{
  isSurvived: boolean;
  isWeekDivider?: boolean;
}>`
  border-right: ${({ theme, isWeekDivider }) =>
    isWeekDivider
      ? `2px solid ${theme.colors.disabledText}`
      : `1px solid ${theme.colors.dividers}`};
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  background: ${({ theme, isSurvived }) => {
    if (!isSurvived) return theme.colors.disabledBackground;
    return theme.colors.white;
  }};
  color: ${({ theme, isSurvived }) =>
    !isSurvived ? theme.colors.disabledText : theme.colors.textPrimary};
  font-size: ${({ theme }) => theme.fonts.t1Regular};
  text-align: center;

  &:last-of-type {
    border-right: none;
  }
`;

const HolidayShieldImage = styled.img`
  width: 24px;
  height: 24px;

  vertical-align: middle;

  object-fit: contain;
`;

const NameCell = styled(BodyCell)<{ isMobile: boolean }>`
  width: var(--name-col-width);
  padding: 6px;

  font: ${({ theme }) => theme.fonts.t5Regular};

  ${({ isMobile, theme }) =>
    isMobile &&
    `
    position: sticky;
    left: 0;
    z-index: ${theme.zIndex.content};
  `}
`;

const NameContent = styled.div`
  width: 100%;

  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;

  white-space: nowrap;
`;

const NameText = styled.span`
  overflow: hidden;
  min-width: 0;

  line-height: 1.2;
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const FailBadge = styled.span`
  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t3Regular};
  white-space: nowrap;
`;

const SummaryCell = styled(BodyCell)<{ isMobile: boolean }>`
  width: var(--summary-col-width);
  font: ${({ theme }) => theme.fonts.t3Regular};

  ${({ isMobile, theme }) =>
    isMobile &&
    `
    position: sticky;
    right: calc(var(--rate-col-width) + var(--summary-sticky-offset));
    z-index: ${theme.zIndex.content};
  `}
`;

const RateCell = styled(BodyCell)<{ isMobile: boolean }>`
  width: var(--rate-col-width);
  font: ${({ theme }) => theme.fonts.t3Regular};

  ${({ isMobile, theme }) =>
    isMobile &&
    `
    position: sticky;
    right: var(--summary-sticky-offset);
    z-index: ${theme.zIndex.content};
  `}
`;
