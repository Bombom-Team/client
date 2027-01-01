import styled from '@emotion/styled';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import type { ReactNode } from 'react';

const IMAGE_SIZE = 44;

interface SubscriptionListItemProps {
  imageUrl?: string;
  name: string;
  subtitle?: ReactNode;
  meta?: ReactNode;
  // 줄 오른쪽의 버튼. 나머지 영역(onClick)과 따로 눌린다
  trailing?: ReactNode;
  onClick: () => void;
}

// 기본 줄 높이는 로고 크기에 맞춘 두 줄(이름 + 보조 줄 또는 숫자 줄)이다.
// 세 줄이 되는 줄(확인이 필요해요)만 내용만큼 늘어난다.
const SubscriptionListItem = ({
  imageUrl,
  name,
  subtitle,
  meta,
  trailing,
  onClick,
}: SubscriptionListItemProps) => {
  return (
    <Container>
      <ItemButton type="button" onClick={onClick}>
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
      </ItemButton>
      {trailing}
    </Container>
  );
};

export default SubscriptionListItem;

const Container = styled.li`
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: 12px;
  align-items: center;

  list-style: none;

  &:last-of-type {
    border-bottom: none;
  }
`;

const ItemButton = styled.button`
  min-width: 0;
  padding: 12px 0;

  display: flex;
  gap: 12px;
  flex: 1;
  align-items: center;

  text-align: left;

  -webkit-tap-highlight-color: transparent;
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
  min-height: ${IMAGE_SIZE}px;

  display: flex;
  gap: 4px;
  flex: 1;
  flex-direction: column;
  justify-content: center;
`;

const NewsletterName = styled.p`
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
