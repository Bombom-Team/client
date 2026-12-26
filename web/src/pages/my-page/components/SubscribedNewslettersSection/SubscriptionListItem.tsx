import styled from '@emotion/styled';
import { createLink } from '@tanstack/react-router';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import { createSlug } from '@/utils/url';
import type { ReactNode } from 'react';

const IMAGE_SIZE = 44;

// 이름(t6, 22px) + 보조 줄(t4, 18px) + 숫자 줄(t3, 16px)과 그 사이 간격(4px × 2)을 모두 담는 높이.
// 줄마다 담긴 내용이 달라도 높이를 같게 두고, 내용은 위에서부터 채운다.
const INFO_MIN_HEIGHT = 64;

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
  align-items: flex-start;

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
  align-items: flex-start;

  -webkit-tap-highlight-color: transparent;

  text-decoration: none;
`;

const ExternalButton = styled.button`
  min-width: 0;
  padding: 12px 0;

  display: flex;
  gap: 12px;
  flex: 1;
  align-items: flex-start;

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
  min-height: ${INFO_MIN_HEIGHT}px;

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
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;

// 동작 버튼은 이름 줄 높이에 맞춰 위쪽에 둔다
const ActionWrapper = styled.div`
  padding-top: 8px;

  display: flex;
  flex-shrink: 0;
  align-items: center;
`;

// 라우트 경로와 params 타입을 유지하려고 styled(Link) 대신 createLink로 만든다
const DetailLink = createLink(DetailAnchor);
