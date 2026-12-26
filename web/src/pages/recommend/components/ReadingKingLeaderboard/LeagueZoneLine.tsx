import styled from '@emotion/styled';
import type { PropsWithChildren } from 'react';

interface LeagueZoneLineProps {
  zone: 'promotion' | 'demotion';
  isPageTop: boolean;
}

// 승급하는 마지막 사람과 강등되는 첫 사람 옆에 긋는 선
const LeagueZoneLine = ({
  zone,
  isPageTop,
  children,
}: PropsWithChildren<LeagueZoneLineProps>) => (
  <Container zone={zone} isPageTop={isPageTop}>
    {children}
  </Container>
);

export default LeagueZoneLine;

/*
 * 목록 간격 안에 끼워 넣어 앞뒤 사람이 벌어지지 않게 한다.
 * 쪽의 맨 위에서는 당길 간격이 없고, 당기면 캐러셀 밖으로 나가 잘린다.
 */
const Container = styled.p<LeagueZoneLineProps>`
  margin: ${({ isPageTop }) => (isPageTop ? '0 0 -8px' : '-8px 0')};

  display: flex;
  gap: 8px;
  align-items: center;

  color: ${({ zone, theme }) =>
    zone === 'promotion'
      ? theme.colors.leaguePromotion
      : theme.colors.leagueDemotion};
  font: ${({ theme }) => theme.fonts.t2Bold};

  &::before,
  &::after {
    border-top: 1px dashed currentcolor;

    flex: 1;

    content: '';
    opacity: 0.5;
  }
`;
