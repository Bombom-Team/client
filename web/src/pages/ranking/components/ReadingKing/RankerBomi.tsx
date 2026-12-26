import { useQuery } from '@tanstack/react-query';
import { getDefaultBomiLook } from '../../utils/defaultBomiLook';
import { queries } from '@/apis/queries';
import BomiAvatar from '@/components/BomiAvatar/BomiAvatar';
import type { BomiLook } from '@/apis/bomi/bomi.api';

interface RankerBomiProps {
  bomi: BomiLook | null;
  size: number;
  variant?: 'full' | 'face';
}

// 랭킹에 선 회원의 봄이. 랭킹은 정지 상태로 그리고, 봄이가 없으면 기본 모습으로 그린다.
const RankerBomi = ({ bomi, size, variant = 'full' }: RankerBomiProps) => {
  const { data: catalogItems = [] } = useQuery(queries.bomiItems());
  // TODO(BOM-1358): 서버 PR③ 배포 후 랭킹 응답에 bomi가 항상 오면 기본 모습 대체를 지운다
  const look = bomi ?? getDefaultBomiLook(catalogItems);

  if (!look) return null;

  return <BomiAvatar {...look} size={size} variant={variant} />;
};

export default RankerBomi;
