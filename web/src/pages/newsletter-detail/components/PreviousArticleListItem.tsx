import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import ClockIcon from '#/assets/svg/clock.svg';

interface PreviousArticleListItemProps {
  title: string;
  contentsSummary: string;
  expectedReadTime: number;
  onClick: () => void;
}

const PreviousArticleListItem = ({
  title,
  contentsSummary,
  expectedReadTime,
  onClick,
}: PreviousArticleListItemProps) => {
  const { t } = useTranslation();
  return (
    <Container onClick={onClick}>
      <InfoWrapper>
        <Title>{title}</Title>
        <Description>{contentsSummary}</Description>
        <MetaInfoRow>
          <ReadTimeBox>
            <ClockIcon width={16} height={16} />
            <MetaInfoText>
              {t('shared.readTime', { minutes: expectedReadTime })}
            </MetaInfoText>
          </ReadTimeBox>
        </MetaInfoRow>
      </InfoWrapper>
    </Container>
  );
};

export default PreviousArticleListItem;

const Container = styled.a`
  padding: 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: 8px;
  flex-direction: column;

  cursor: pointer;
  transition: background 0.2s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

const InfoWrapper = styled.div`
  display: flex;
  gap: 6px;
  flex-direction: column;
`;

const Title = styled.h3`
  overflow: hidden;

  display: -webkit-box;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Bold};

  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;

const Description = styled.p`
  overflow: hidden;

  display: -webkit-box;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;

const MetaInfoRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const MetaInfoText = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const ReadTimeBox = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;
