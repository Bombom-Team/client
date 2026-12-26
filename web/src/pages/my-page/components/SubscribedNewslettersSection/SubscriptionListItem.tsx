import styled from '@emotion/styled';
import { createLink } from '@tanstack/react-router';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import { createSlug } from '@/utils/url';
import type { ReactNode } from 'react';

const IMAGE_SIZE = 44;

// 기본 줄 높이는 로고 크기에 맞춘 두 줄(이름 + 보조 줄 또는 숫자 줄)이다.
// 세 줄이 되는 줄(확인이 필요해요)만 내용만큼 늘어난다.

interface SubscriptionListItemProps {
  newsletterId: number;
  imageUrl?: string;
  name: string;
  subtitle?: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  // 값이 있으면 봄봄 상세 화면 대신 외부 주소를 연다
  onExternalOpen?: () => void;
  onNavigate?: () => void;
}

const SubscriptionListItem = ({
  newsletterId,
  imageUrl,
  name,
  subtitle,
  meta,
  action,
  onExternalOpen,
  onNavigate,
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
      {onExternalOpen ? (
        <ExternalButton type="button" onClick={onExternalOpen}>
          {content}
        </ExternalButton>
      ) : (
        <DetailLink
          to="/newsletters/$newsletterId/$name"
          params={{
            newsletterId: String(newsletterId),
            name: createSlug(name, String(newsletterId)),
          }}
          onClick={onNavigate}
        >
          {content}
        </DetailLink>
      )}
      {action && <ActionWrapper>{action}</ActionWrapper>}
    </Container>
  );
};

export default SubscriptionListItem;

const Container = styled.li`
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: 8px;
  align-items: center;

  list-style: none;

  &:last-of-type {
    border-bottom: none;
  }
`;

const DetailAnchor = styled.a`
  min-width: 0;
  padding: 12px 0;

  display: flex;
  gap: 12px;
  flex: 1;
  align-items: center;

  -webkit-tap-highlight-color: transparent;

  text-decoration: none;
`;

const ExternalButton = styled.button`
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

const ActionWrapper = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: center;
`;

// 라우트 경로와 params 타입을 유지하려고 styled(Link) 대신 createLink로 만든다
const DetailLink = createLink(DetailAnchor);
