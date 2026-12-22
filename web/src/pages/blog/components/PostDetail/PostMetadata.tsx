import { theme } from '@bombom/shared/theme';
import { Flex, Text, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { formatDate } from '@/utils/date';
import type { Device } from '@bombom/shared/ui-web';
import ClockIcon from '#/assets/svg/clock.svg';

interface PostMetadataProps {
  categoryName: string;
  publishedAt: string;
  readingTime?: number;
  hashTags: string[];
}

const PostMetadata = ({
  categoryName,
  publishedAt,
  readingTime,
  hashTags,
}: PostMetadataProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const formattedDate = formatDate(new Date(publishedAt));

  return (
    <Flex direction="column" gap={16}>
      <MetaWrapper gap={device === 'mobile' ? 8 : 16} align="center">
        <CategoryBadge device={device}>{categoryName}</CategoryBadge>
        <Text
          aria-hidden="true"
          color="textTertiary"
          font={device === 'mobile' ? 't3Regular' : 't7Regular'}
        >
          •
        </Text>
        <MetaInfo>
          <PublishedTime
            as="time"
            dateTime={publishedAt}
            color="textTertiary"
            font={device === 'mobile' ? 't3Regular' : 't7Regular'}
          >
            {formattedDate}
          </PublishedTime>
        </MetaInfo>
        {readingTime && (
          <>
            <Text
              aria-hidden="true"
              color="textTertiary"
              font={device === 'mobile' ? 't3Regular' : 't7Regular'}
            >
              •
            </Text>
            <MetaInfo>
              <ClockIcon
                aria-hidden="true"
                width={device === 'mobile' ? 12 : 20}
                height={device === 'mobile' ? 12 : 20}
                color={theme.colors.textTertiary}
              />
              <Text
                color="textTertiary"
                font={device === 'mobile' ? 't3Regular' : 't7Regular'}
              >
                {t('blog.readingTime', { minutes: readingTime })}
              </Text>
            </MetaInfo>
          </>
        )}
      </MetaWrapper>
      {hashTags.length > 0 && (
        <Flex gap={8} wrap="wrap">
          {hashTags.map((tag) => (
            <Text
              key={tag}
              color="primaryBomBom"
              font={device === 'mobile' ? 't3Regular' : 't7Regular'}
            >
              #{tag}
            </Text>
          ))}
        </Flex>
      )}
    </Flex>
  );
};

export default PostMetadata;

const CategoryBadge = styled.span<{ device: Device }>`
  padding: ${({ device }) => (device === 'mobile' ? '4px 8px' : '4px 12px')};
  border-radius: 12px;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t5Regular : theme.fonts.t6Regular};
`;

const MetaWrapper = styled(Flex)`
  text-align: center;
`;

const PublishedTime = styled(Text)`
  display: inline-flex;
  align-items: center;
  justify-content: center;

  text-align: center;
  vertical-align: middle;
`;

const MetaInfo = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;

  svg {
    margin-bottom: 2px;
  }
`;
