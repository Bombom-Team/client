import styled from '@emotion/styled';

export const Container = styled.section`
  padding: 16px;
  border-radius: 16px;

  display: flex;
  gap: 12px;
  flex-direction: column;

  background-color: ${({ theme }) => `${theme.colors.primaryBomBom}10`};
`;

export const MyRankInfo = styled.div`
  display: flex;
  flex-direction: column;
`;

/* 닉네임이 한 줄을 다 차지할 만큼 길 때만 글자 단위로 줄을 바꾼다. */
export const NameWrapper = styled.div`
  min-width: 0;
  min-height: 36px;
  max-width: 100%;

  display: flex;
  gap: 8px;
  align-items: center;

  overflow-wrap: anywhere;
`;

/* 글자가 커져 두 항목이 한 줄에 들어가지 않으면 뒤 항목이 다음 줄로 내려간다. */
export const InfoWrapper = styled.div`
  display: flex;
  gap: 4px 8px;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
`;

export const MyRankLabel = styled.div`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

export const MyRankValue = styled.div`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

export const MyReadValue = styled.div`
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

export const StreakValueWrapper = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;

export const ProgressBox = styled.div`
  display: flex;
  gap: 4px;
  flex-direction: column;
`;

export const ProgressLabel = styled.div`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;
