import { Text, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import { trackCardClick } from '@/libs/posthog/exposure';
import { formatDate } from '@/utils/date';
import { createSlug } from '@/utils/url';
import type { PostListItem } from '@/pages/blog/types/post';
import type { Device } from '@bombom/shared/ui-web';

interface PostCardProps {
  post: PostListItem;
}

const PostCard = ({ post }: PostCardProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const slug = createSlug(post.title);

  return (
    <Container
      onClick={() =>
        trackCardClick('blog_post_clicked', {
          post_id: post.postId,
          section: 'list',
        })
      }
      to={`/blog/post/${post.postId}/${slug}`}
      aria-label={t('blog.postLabel', { title: post.title })}
    >
      <Thumbnail device={device}>
        {post.thumbnailImageUrl ? (
          <ThumbnailImage src={post.thumbnailImageUrl} alt={post.title} />
        ) : (
          <NoThumbnailPlaceholder>
            {t('blog.noThumbnail')}
          </NoThumbnailPlaceholder>
        )}
      </Thumbnail>

      <ContentWrapper>
        <Text
          color="textTertiary"
          font={device === 'mobile' ? 't3Regular' : 't6Regular'}
        >
          {post.categoryName}
        </Text>

        <Title device={device}>{post.title}</Title>

        <MetaInfo>
          <Text
            color="textTertiary"
            font={device === 'mobile' ? 't3Regular' : 't6Regular'}
          >
            <time dateTime={post.publishedAt}>
              {formatDate(new Date(post.publishedAt))}
            </time>
          </Text>
        </MetaInfo>
      </ContentWrapper>
    </Container>
  );
};

export default PostCard;

export const Container = styled(Link)`
  border-radius: 16px;

  display: flex;
  gap: 16px;
  flex-direction: column;

  color: inherit;

  cursor: pointer;
  text-decoration: none;

  &:hover img {
    transform: scale(1.05);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 2px;
  }
`;

const Thumbnail = styled.div<{ device: Device }>`
  overflow: hidden;
  position: relative;
  width: 100%;
  border-radius: 16px;

  background-color: ${({ theme }) => theme.colors.dividers};

  aspect-ratio: 16 / 9;

  img {
    transition: transform 0.3s ease;
  }
`;

const ThumbnailImage = styled(ImageWithFallback)`
  width: 100%;
  height: 100%;

  object-fit: cover;
`;

const NoThumbnailPlaceholder = styled.div`
  width: 100%;
  height: 100%;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.dividers};
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5SemiBold};
`;

const Title = styled.h3<{ device: Device }>`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t7Bold : theme.fonts.t10Bold};
  line-height: 1.4;
`;

export const ContentWrapper = styled.div`
  display: flex;
  gap: 12px;
  flex-direction: column;
`;

export const MetaInfo = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;

  svg {
    margin-bottom: 2px;
  }
`;
