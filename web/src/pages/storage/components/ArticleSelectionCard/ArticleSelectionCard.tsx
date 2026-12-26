import { Checkbox, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { textIconSize } from '@/libs/webview/appFontScale';
import {
  Container,
  Description,
  InfoWrapper,
  MetaInfoRow,
  MetaInfoText,
  Thumbnail,
  ThumbnailWrapper,
  Title,
} from '@/pages/today/components/ArticleCard/ArticleCard';
import { formatDate } from '@/utils/date';
import type { Article } from '@/types/articles';
import ClockIcon from '#/assets/svg/clock.svg';

interface ArticleSelectionCardProps {
  article: Article;
  checked: boolean;
  onCheck: () => void;
}

const ArticleSelectionCard = ({
  article,
  checked,
  onCheck,
}: ArticleSelectionCardProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device === 'mobile';
  const {
    articleId,
    title,
    contentsSummary,
    arrivedDateTime,
    thumbnailUrl,
    expectedReadTime,
    isRead,
    newsletter,
  } = article;

  return (
    <Container
      isRead={isRead ?? false}
      readVariant="transparent"
      isMobile={isMobile}
    >
      <InfoWrapper isMobile={isMobile}>
        <TitleCheckbox isMobile={isMobile}>
          <Checkbox
            id={String(articleId)}
            variant="outlined"
            checked={checked}
            onChange={onCheck}
          >
            <SelectableTitle as="span" isMobile={isMobile}>
              {title}
            </SelectableTitle>
          </Checkbox>
        </TitleCheckbox>
        <Description>{contentsSummary || title}</Description>
        <MetaInfoRow isMobile={isMobile}>
          <MetaInfoText>
            {t('today.card.from', { name: newsletter?.name ?? '' })}
          </MetaInfoText>
          <MetaInfoText>
            {formatDate(new Date(arrivedDateTime ?? ''))}
          </MetaInfoText>
          {isRead ? (
            <MetaInfoText>{t('today.card.read')}</MetaInfoText>
          ) : (
            <ReadTimeBox>
              <ClockIcon />
              <MetaInfoText>
                {t('today.card.readTime', { minutes: expectedReadTime })}
              </MetaInfoText>
            </ReadTimeBox>
          )}
        </MetaInfoRow>
      </InfoWrapper>
      <ThumbnailWrapper>
        <Thumbnail
          isMobile={isMobile}
          src={thumbnailUrl ?? newsletter?.imageUrl ?? ''}
          alt=""
        />
      </ThumbnailWrapper>
    </Container>
  );
};

export default ArticleSelectionCard;

// 제목이 두 줄이어도 체크박스를 첫 줄 가운데에 맞춘다
const TitleCheckbox = styled.div<{ isMobile: boolean }>`
  label {
    align-items: flex-start;
  }

  label > div {
    margin-top: ${({ isMobile }) => (isMobile ? '1px' : '6px')};
  }
`;

// 체크박스 라벨을 카드 전체로 넓혀, 카드 어디를 눌러도 선택되게 한다
const SelectableTitle = styled(Title)`
  &::after {
    position: absolute;
    z-index: ${({ theme }) => theme.zIndex.content};

    content: '';
    inset: 0;
  }
`;

const ReadTimeBox = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;

  svg {
    ${textIconSize(16)}
  }
`;
