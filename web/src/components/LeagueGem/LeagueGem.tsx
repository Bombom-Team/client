import styled from '@emotion/styled';
import { getLeagueGemUrl } from '@/utils/leagueGem';
import type { LeagueTier } from '@/apis/league/league.api';

interface LeagueGemProps {
  tier: LeagueTier;
  size: number;
  // 옆에 리그 이름이 따로 있으면 비워 두어 스크린 리더가 두 번 읽지 않게 한다.
  alt?: string;
  className?: string;
}

const LeagueGem = ({ tier, size, alt = '', className }: LeagueGemProps) => (
  <Container
    className={className}
    src={getLeagueGemUrl(tier)}
    alt={alt}
    width={size}
    height={size}
    draggable={false}
  />
);

export default LeagueGem;

const Container = styled.img`
  flex-shrink: 0;
`;
