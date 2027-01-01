import styled from '@emotion/styled';
import CountUpNumber from './CountUpNumber';
import { STAMP_PRESS } from '../constants/keyframes';
import { LITERACY_COLORS, LITERACY_FONTS } from '../constants/style';
import { useCountUp } from '../hooks/useCountUp';

interface PcChallengerCountProps {
  count: number;
}

// 세는 동안 매 프레임 바뀌는 값을 이 컴포넌트 안에 두어, 시작 화면 전체가 다시 그려지지 않게 한다.
const PcChallengerCount = ({ count }: PcChallengerCountProps) => {
  const { value, isDone } = useCountUp({ target: count });

  return (
    <Container>
      <Count>
        <CountUpNumber value={value} finalValue={count} />
      </Count>
      명
      <StampSlot>{isDone && <Stamp aria-hidden="true">돌파!</Stamp>}</StampSlot>
    </Container>
  );
};

export default PcChallengerCount;

const Container = styled.span`
  padding: 8px 20px;

  display: flex;
  gap: 4px;
  align-items: baseline;
`;

const Count = styled.b`
  color: ${LITERACY_COLORS.stamp};
  font: 400 32px/1 ${LITERACY_FONTS.display};
`;

// 도장은 칸 높이를 바꾸지 않도록 폭만 차지하고, 숫자 줄 가운데에 겹쳐 찍는다.
const StampSlot = styled.span`
  position: relative;
  width: 48px;
  margin-left: 4px;

  align-self: center;
`;

// 다 센 순간 나타나며 찍힌다. 동작 감소 설정이면 페이지 공통 규칙이 움직임을 없앤다.
const Stamp = styled.span`
  position: absolute;
  top: 50%;
  left: 0;
  width: 48px;
  height: 48px;
  margin-top: calc(48px / -2);
  border: 3px solid ${LITERACY_COLORS.stamp};
  border-radius: 50%;

  display: grid;

  color: ${LITERACY_COLORS.stamp};
  font: 800 12px/1 ${LITERACY_FONTS.serif};

  animation: ${STAMP_PRESS} 0.22s cubic-bezier(0.3, 1.6, 0.5, 1) both;

  place-items: center;
  transform: rotate(-14deg);
`;
