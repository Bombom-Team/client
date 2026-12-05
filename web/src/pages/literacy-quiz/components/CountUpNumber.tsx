import styled from '@emotion/styled';

interface CountUpNumberProps {
  value: number;
  finalValue: number;
}

// 세는 동안 자릿수가 늘어도 뒤의 '명'과 도장이 밀리지 않도록, 최종 숫자 폭을 미리 잡고 오른쪽에 맞춘다.
const CountUpNumber = ({ value, finalValue }: CountUpNumberProps) => {
  return (
    <Container>
      <Reserved aria-hidden="true">
        {finalValue.toLocaleString('ko-KR')}
      </Reserved>
      <Current>{value.toLocaleString('ko-KR')}</Current>
    </Container>
  );
};

export default CountUpNumber;

const Container = styled.span`
  display: inline-grid;
  font-variant-numeric: tabular-nums;
`;

const Reserved = styled.span`
  visibility: hidden;
  grid-area: 1 / 1;
`;

const Current = styled.span`
  justify-self: end;
  grid-area: 1 / 1;
`;
