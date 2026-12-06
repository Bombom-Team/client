import styled from '@emotion/styled';
import CountUpNumber from './CountUpNumber';
import { STAMP_PRESS } from '../constants/keyframes';
import { LITERACY_COLORS, LITERACY_FONTS } from '../constants/style';
import { useCountUp } from '../hooks/useCountUp';

interface ChallengerCountProps {
  count: number;
}

// 세는 동안 매 프레임 바뀌는 값을 이 컴포넌트 안에 두어, 시작 화면 전체가 다시 그려지지 않게 한다.
const ChallengerCount = ({ count }: ChallengerCountProps) => {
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

export default ChallengerCount;

const Container = styled.span`
  padding: 1.6cqw 4cqw;

  display: flex;
  gap: 1cqw;
  align-items: baseline;
`;

const Count = styled.b`
  color: ${LITERACY_COLORS.stamp};
  font: 400 6.4cqw/1 ${LITERACY_FONTS.display};
`;

// 도장은 칸 높이를 바꾸지 않도록 폭만 차지하고, 숫자 줄 가운데에 겹쳐 찍는다.
const StampSlot = styled.span`
  position: relative;
  width: 10cqw;
  margin-left: 1cqw;

  align-self: center;
`;

// 다 센 순간 나타나며 찍힌다. 동작 감소 설정이면 페이지 공통 규칙이 움직임을 없앤다.
const Stamp = styled.span`
  position: absolute;
  top: 50%;
  left: 0;
  width: 10cqw;
  height: 10cqw;
  margin-top: calc(10cqw / -2);
  border: 0.6cqw solid ${LITERACY_COLORS.stamp};
  border-radius: 50%;

  display: grid;

  color: ${LITERACY_COLORS.stamp};
  font: 800 2.5cqw/1 ${LITERACY_FONTS.serif};

  animation: ${STAMP_PRESS} 0.22s cubic-bezier(0.3, 1.6, 0.5, 1) both;

  place-items: center;
  transform: rotate(-14deg);
`;
