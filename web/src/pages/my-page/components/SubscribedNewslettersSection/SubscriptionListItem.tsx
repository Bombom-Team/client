import styled from '@emotion/styled';
import { ChevronRight } from 'lucide-react';
import { MY_PAGE_ICON_STROKE_WIDTH } from '../../constants/icon';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import type { ReactNode } from 'react';

const IMAGE_SIZE = 44;

interface SubscriptionListItemProps {
  imageUrl?: string;
  name: string;
  subtitle?: ReactNode;
  meta?: ReactNode;
  // 값이 있으면 줄 전체를 누를 수 있다. 할 수 있는 동작이 없는 구독은 넘기지 않는다
  onClick?: () => void;
}

const SubscriptionListItem = ({
  imageUrl,
  name,
  subtitle,
  meta,
  onClick,
}: SubscriptionListItemProps) => {
  const content = (
    <>
      <NewsletterImage
        src={imageUrl ?? ''}
        alt=""
        width={IMAGE_SIZE}
        height={IMAGE_SIZE}
      />
      <NewsletterInfo>
        <NewsletterName>{name}</NewsletterName>
        {subtitle && <Subtitle>{subtitle}</Subtitle>}
        {meta}
      </NewsletterInfo>
    </>
  );

  return (
    <Container>
      {onClick ? (
        <ItemButton type="button" onClick={onClick}>
          {content}
          <ChevronIcon
            size={20}
            strokeWidth={MY_PAGE_ICON_STROKE_WIDTH}
            aria-hidden
          />
        </ItemButton>
      ) : (
        <ItemRow>{content}</ItemRow>
      )}
    </Container>
  );
};

export default SubscriptionListItem;

const Container = styled.li`
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};
  list-style: none;

  &:last-of-type {
    border-bottom: none;
  }
`;

const ItemRow = styled.div`
  width: 100%;
  padding: 12px 0;

  display: flex;
  gap: 12px;
  align-items: center;

  text-align: left;
`;

const ItemButton = styled.button`
  width: 100%;
  padding: 12px 0;

  display: flex;
  gap: 12px;
  align-items: center;

  text-align: left;

  -webkit-tap-highlight-color: transparent;

  transition: background-color 0.2s ease;

  &:active {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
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
  gap: 4px;
  flex: 1;
  flex-direction: column;
`;

const NewsletterName = styled.p`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6SemiBold};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const Subtitle = styled.p`
  display: flex;
  gap: 6px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;

const ChevronIcon = styled(ChevronRight)`
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.icons};
`;
