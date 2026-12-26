import styled from '@emotion/styled';

interface RankingEmptyProps {
  message: string;
}

const RankingEmpty = ({ message }: RankingEmptyProps) => (
  <Container>{message}</Container>
);

export default RankingEmpty;

const Container = styled.p`
  padding: 48px 16px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;
`;
