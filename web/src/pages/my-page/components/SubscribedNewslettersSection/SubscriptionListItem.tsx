import styled from '@emotion/styled';
import { createLink } from '@tanstack/react-router';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import type { ReactNode } from 'react';

const IMAGE_SIZE = 44;

interface SubscriptionListItemProps {
  newsletterId: number;
  imageUrl?: string;
  name: string;
  subtitle?: ReactNode;
  meta?: ReactNode;
  // 줄 오른쪽에 보이는 표시. 줄 전체가 링크라 따로 누르는 요소가 아니다
  trailing?: ReactNode;
  onClick?: () => void;
}

// 기본 줄 높이는 로고 크기에 맞춘 두 줄(이름 + 보조 줄 또는 숫자 줄)이다.
// 세 줄이 되는 줄(확인이 필요해요)만 내용만큼 늘어난다.
const SubscriptionListItem = ({
  newsletterId,
  imageUrl,
  name,
  subtitle,
  meta,
  trailing,
  onClick,
}: SubscriptionListItemProps) => {
  return (
    <Container>
      <ItemLink
        to="/my/newsletters/$newsletterId"
        params={{ newsletterId: String(newsletterId) }}
        onClick={onClick}
      >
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
        {trailing}
      </ItemLink>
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

const ItemAnchor = styled.a`
  width: 100%;
  padding: 12px 0;

  display: flex;
  gap: 12px;
  align-items: center;

  -webkit-tap-highlight-color: transparent;

  text-decoration: none;
`;

// 라우트 경로와 params 타입을 유지하려고 styled(Link) 대신 createLink로 만든다
const ItemLink = createLink(ItemAnchor);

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
