import styled from '@emotion/styled';
import Chip from '@/components/Chip/Chip';
import { scaleByAppFontScale } from '@/libs/webview/appFontScale';
import { formatDate } from '@/utils/date';
import ClockIcon from '#/assets/svg/clock.svg';

interface ArticleHeaderProps {
  title: string;
  newsletterCategory: string;
  newsletterName: string;
  arrivedDateTime: Date;
  expectedReadTime: number;
}

const ArticleHeader = ({
  title,
  newsletterCategory,
  newsletterName,
  arrivedDateTime,
  expectedReadTime,
}: ArticleHeaderProps) => {
  return (
    <Container>
      <TitleRow>
        <Title>{title}</Title>
      </TitleRow>
      <MetaInfoRow>
        <Chip text={newsletterCategory} />
        <MetaInfoText>from {newsletterName}</MetaInfoText>
        <MetaInfoText>{formatDate(arrivedDateTime)}</MetaInfoText>
        <ReadTimeBox>
          <ClockIcon width={16} height={16} />
          <MetaInfoText>{expectedReadTime}분</MetaInfoText>
        </ReadTimeBox>
      </MetaInfoRow>
    </Container>
  );
};

export default ArticleHeader;

const Container = styled.div`
  padding: 20px 0;

  display: flex;
  gap: 12px;
  flex-direction: column;
  align-items: flex-start;
  align-self: stretch;
`;

const TitleRow = styled.div`
  width: 100%;

  display: flex;
  gap: 12px;
  align-items: flex-start;
`;

const Title = styled.h2`
  flex: 1;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t11Bold};
`;

const MetaInfoRow = styled.div`
  width: 100%;

  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
`;

const MetaInfoText = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const ReadTimeBox = styled.div`
  display: flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;

  /* 앱에서 글자가 커지면 옆의 아이콘도 같은 비율로 키운다. */
  svg {
    width: ${scaleByAppFontScale(16)};
    height: ${scaleByAppFontScale(16)};

    flex-shrink: 0;
  }
`;
