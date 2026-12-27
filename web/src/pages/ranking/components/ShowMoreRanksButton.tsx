import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

interface ShowMoreRanksButtonProps {
  start: number;
  end: number;
  onClick: () => void;
}

const ShowMoreRanksButton = ({
  start,
  end,
  onClick,
}: ShowMoreRanksButtonProps) => {
  const { t } = useTranslation();

  return (
    <Container type="button" onClick={onClick}>
      {t('ranking.showMore', { start, end })}
      <ChevronIcon direction="down" width={20} height={20} aria-hidden />
    </Container>
  );
};

export default ShowMoreRanksButton;

const Container = styled.button`
  width: 100%;
  min-height: 52px;
  margin-top: 12px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 16px;

  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;

  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Bold};

  cursor: pointer;
  transition: background-color 0.2s ease;

  @media (hover: hover) {
    &:hover {
      background: ${({ theme }) => theme.colors.backgroundHover};
    }
  }
`;
