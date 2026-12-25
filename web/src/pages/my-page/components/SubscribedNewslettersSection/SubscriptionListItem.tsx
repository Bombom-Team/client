import styled from '@emotion/styled';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import type { ReactNode } from 'react';

const IMAGE_SIZE = 48;

interface SubscriptionListItemProps {
  imageUrl?: string;
  name: string;
  subtitle?: string;
  actions?: ReactNode;
}

const SubscriptionListItem = ({
  imageUrl,
  name,
  subtitle,
  actions,
}: SubscriptionListItemProps) => {
  return (
    <Container>
      <NewsletterImage
        src={imageUrl ?? ''}
        alt=""
        width={IMAGE_SIZE}
        height={IMAGE_SIZE}
      />
      <NewsletterInfo>
        <NewsletterName>{name}</NewsletterName>
        {subtitle && <Subtitle>{subtitle}</Subtitle>}
      </NewsletterInfo>
      {actions && <ActionWrapper>{actions}</ActionWrapper>}
    </Container>
  );
};

export default SubscriptionListItem;

const Container = styled.li`
  padding: 12px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: 12px;
  align-items: center;

  list-style: none;

  &:last-of-type {
    border-bottom: none;
  }
`;

const NewsletterImage = styled(ImageWithFallback)`
  width: ${IMAGE_SIZE}px;
  height: ${IMAGE_SIZE}px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 50%;

  flex-shrink: 0;

  object-fit: cover;
`;

const NewsletterInfo = styled.div`
  min-width: 0;

  display: flex;
  gap: 2px;
  flex: 1;
  flex-direction: column;
`;

const NewsletterName = styled.h3`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6SemiBold};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const Subtitle = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;

const ActionWrapper = styled.div`
  display: flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;
`;
