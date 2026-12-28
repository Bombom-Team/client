import { theme } from '@bombom/shared/theme';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback';
import type { ComponentProps, ReactNode } from 'react';
import CheckIcon from '#/assets/svg/check-circle.svg';

interface ImageInfoCardProps extends ComponentProps<'div'> {
  imageUrl: string;
  title: string;
  badge?: ReactNode;
  description: string;
  isSubscribed: boolean;
  as?: React.ElementType;
}

function ImageInfoCard({
  imageUrl,
  title,
  badge,
  description,
  isSubscribed,
  as = 'div',
  ...props
}: ImageInfoCardProps) {
  const { t } = useTranslation();
  return (
    <Container as={as} {...props}>
      <Image
        src={imageUrl}
        alt={t('components.imageInfoCard.imageAlt', { title })}
      />
      <InfoBox>
        <TitleBox>
          <Title>{title}</Title>
          {badge}
          {isSubscribed && (
            <CheckIcon
              width={20}
              height={20}
              fill={theme.colors.primaryBomBom}
            />
          )}
        </TitleBox>
        <Description>{description || title}</Description>
      </InfoBox>
    </Container>
  );
}

export default ImageInfoCard;

export const Container = styled.div`
  width: 100%;
  padding: 0;

  display: flex;
  gap: 12px;
  align-items: center;

  text-align: left;

  box-sizing: border-box;
`;

const Image = styled(ImageWithFallback)`
  width: 64px;
  height: 64px;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgb(0 0 0 / 10%);

  flex-shrink: 0;

  object-fit: cover;
`;

export const InfoBox = styled.div`
  min-height: 64px;

  display: flex;
  gap: 4px;
  flex: 1;
  flex-direction: column;
  justify-content: center;
`;

const TitleBox = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const Title = styled.h3`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Bold};
  line-height: 1;
`;

const Description = styled.p`
  overflow: hidden;
  margin: 0;

  display: -webkit-box;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;
