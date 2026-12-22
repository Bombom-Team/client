import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import Badge from '@/components/Badge/Badge';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import { useNewsletterCategoryName } from '@/hooks/useNewsletterCategoryName';
import { observeExposure, trackCardClick } from '@/libs/posthog/exposure';
import type { components } from '@/types/openapi';
import ClockIcon from '#/assets/svg/clock.svg';

interface NewsletterItemCardProps {
  position?: number;
  data: components['schemas']['ArticleResponse'];
}

export default function NewsletterItemCard({
  data,
  position,
}: NewsletterItemCardProps) {
  const { t } = useTranslation();
  const getCategoryName = useNewsletterCategoryName();
  const device = useDevice();
  const {
    articleId,
    title,
    contentsSummary,
    thumbnailUrl,
    expectedReadTime,
    newsletter,
  } = data;

  return (
    <Container
      ref={observeExposure('article_impression', {
        position,
        article_id: articleId,
        section: 'recommended',
        content_type: 'article',
        is_read: false,
      })}
      onClick={() =>
        trackCardClick('article_clicked', {
          position,
          article_id: articleId,
          section: 'recommended',
          content_type: 'article',
          is_read: false,
        })
      }
      to={`/articles/${articleId}`}
    >
      <ImageWrapper>
        <NewsletterImage
          src={thumbnailUrl ?? newsletter?.imageUrl ?? ''}
          alt={title ?? ''}
        />
        {device === 'mobile' && (
          <CategoryBadgeBox>
            <Badge text={getCategoryName(newsletter?.category ?? '')} />
          </CategoryBadgeBox>
        )}
      </ImageWrapper>

      <ContentWrapper>
        <TextContent>
          <Title>{title}</Title>
          <Description>{contentsSummary}</Description>
        </TextContent>

        <MetaContent>
          {device !== 'mobile' && (
            <Badge text={getCategoryName(newsletter?.category ?? '')} />
          )}
          <MetaInfo>
            <NewsletterName>
              {t('today.card.from', { name: newsletter?.name ?? '' })}
            </NewsletterName>
            <ReadTimeBox>
              <ClockIcon width={16} height={16} />
              <SourceText>
                {t('detail.readTime', { minutes: expectedReadTime })}
              </SourceText>
            </ReadTimeBox>
          </MetaInfo>
        </MetaContent>
      </ContentWrapper>
    </Container>
  );
}

const Container = styled(Link)`
  overflow: hidden;
  width: 100%;
  max-width: 320px;
  border-radius: 20px;
  box-shadow:
    0 4px 6px -1px rgb(0 0 0 / 10%),
    0 2px 4px -1px rgb(0 0 0 / 6%);

  display: flex;
  flex-direction: column;

  background: ${({ theme }) => theme.colors.white};

  transition: all 0.2s ease;
`;

const ImageWrapper = styled.div`
  position: relative;
`;

const NewsletterImage = styled(ImageWithFallback)`
  width: 100%;

  aspect-ratio: 16 / 9;

  object-fit: cover;
  object-position: center;
`;

const CategoryBadgeBox = styled.div`
  position: absolute;
  top: 8px;
  left: 8px;
`;

const ContentWrapper = styled.div`
  padding: 20px;

  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: space-between;
`;

const TextContent = styled.div`
  margin-bottom: 16px;
`;

const Title = styled.h3`
  overflow: hidden;
  margin-bottom: 8px;

  display: -webkit-box;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Bold};

  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  text-overflow: ellipsis;
`;

const Description = styled.p`
  overflow: hidden;

  display: -webkit-box;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  text-overflow: ellipsis;
`;

const MetaContent = styled.div`
  min-width: 0;

  display: flex;
  gap: 8px;
  align-items: center;
`;

const MetaInfo = styled.div`
  min-width: 0;

  display: flex;
  gap: 8px;
  align-items: center;
`;

const NewsletterName = styled.span`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const SourceText = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  white-space: nowrap;
`;

const ReadTimeBox = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;

  white-space: nowrap;
`;
