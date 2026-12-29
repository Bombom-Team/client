import { useQuery } from '@tanstack/react-query';
import { getDefaultBomiLook } from '../utils/defaultBomiLook';
import { queries } from '@/apis/queries';
import BomiAvatar from '@/components/BomiAvatar/BomiAvatar';
import type { BomiLook } from '@/apis/bomi/bomi.api';

interface RankerBomiProps {
  bomi: BomiLook | null;
  size: number;
  variant?: 'full' | 'face';
  // 크게 보여 줄 때(RankerBomiModal)만 눈을 깜빡인다
  isBlinking?: boolean;
}

// 랭킹에 선 회원의 봄이. 랭킹은 정지 상태로 그리고, 봄이가 없으면 기본 모습으로 그린다.
const RankerBomi = ({
  bomi,
  size,
  variant = 'full',
  isBlinking = false,
}: RankerBomiProps) => {
  const { data: catalogItems = [] } = useQuery(queries.bomiItems());
  // 서버 배포 전이나 서버가 기본 모습을 만들지 못한 경우(카탈로그 데이터 오류) bomi가 null이라 기본 모습으로 대신한다
  const look = bomi ?? getDefaultBomiLook(catalogItems);

  // 카탈로그가 없으면 몸 없이 포즈 소품(핸드폰)만 그려지므로, 받을 때까지 그리지 않는다
  if (!look || catalogItems.length === 0) return null;

  return (
    <BomiAvatar
      {...look}
      size={size}
      variant={variant}
      isBlinking={isBlinking}
    />
  );
};

export default RankerBomi;
