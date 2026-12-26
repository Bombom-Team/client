import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createLink } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import SubscriptionStats from './SubscriptionStats';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import { createSlug } from '@/utils/url';

const IMAGE_SIZE = 48;

interface SheetAction {
  label: string;
  onClick: () => void;
  // 사용자가 직접 마무리해야 하는 동작만 주황으로 채운다
  isAttention?: boolean;
}

interface SubscriptionSheetProps {
  newsletterId: number;
  imageUrl?: string;
  name: string;
  description?: string;
  articleCount: number;
  highlightCount: number;
  // 동작 버튼 대신 보여 줄 상태 안내(취소 중, 봄봄에서 취소할 수 없음 등)
  notice?: string;
  actions?: SheetAction[];
  // 값이 있으면 봄봄 상세 화면 대신 외부 주소를 연다
  onExternalOpen?: () => void;
  onDetailOpen?: () => void;
  onClose: () => void;
}

// 구독 뉴스레터 목록에서 줄을 누르면 아래에서 올라와, 정보를 보고 수정·해지를 고르게 한다
const SubscriptionSheet = ({
  newsletterId,
  imageUrl,
  name,
  description,
  articleCount,
  highlightCount,
  notice,
  actions,
  onExternalOpen,
  onDetailOpen,
  onClose,
}: SubscriptionSheetProps) => {
  const { t } = useTranslation();

  return (
    <Container>
      <Header>
        <NewsletterImage
          src={imageUrl ?? ''}
          alt=""
          width={IMAGE_SIZE}
          height={IMAGE_SIZE}
        />
        <HeaderInfo>
          <Name>{name}</Name>
          <SubscriptionStats
            articleCount={articleCount}
            highlightCount={highlightCount}
          />
        </HeaderInfo>
      </Header>

      {description && <Description>{description}</Description>}
      {notice && <Notice>{notice}</Notice>}
      {actions && actions.length > 0 && (
        <ActionList>
          {actions.map(({ label, onClick, isAttention }) => (
            <ActionButton
              key={label}
              variant={isAttention ? 'filled' : 'outlined'}
              onClick={onClick}
            >
              {label}
            </ActionButton>
          ))}
        </ActionList>
      )}

      <FooterRow>
        {onExternalOpen ? (
          <FooterButton type="button" onClick={onExternalOpen}>
            {t('my.subscriptions.sheet.viewNewsletter')}
          </FooterButton>
        ) : (
          <DetailLink
            to="/newsletters/$newsletterId/$name"
            params={{
              newsletterId: String(newsletterId),
              name: createSlug(name, String(newsletterId)),
            }}
            onClick={onDetailOpen}
          >
            {t('my.subscriptions.sheet.viewNewsletter')}
          </DetailLink>
        )}
        <FooterButton type="button" onClick={onClose}>
          {t('my.subscriptions.close')}
        </FooterButton>
      </FooterRow>
    </Container>
  );
};

export default SubscriptionSheet;

const Container = styled.div`
  width: 100%;
  padding: 8px 4px 4px;

  display: flex;
  gap: 16px;
  flex-direction: column;
`;

const Header = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const NewsletterImage = styled(ImageWithFallback)`
  width: ${IMAGE_SIZE}px;
  height: ${IMAGE_SIZE}px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 50%;

  flex-shrink: 0;

  object-fit: cover;
`;

const HeaderInfo = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const Name = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  word-break: keep-all;
`;

const Notice = styled.p`
  padding: 12px 16px;
  border-radius: 12px;

  background-color: ${({ theme }) => theme.colors.backgroundHover};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};

  word-break: keep-all;
`;

const ActionList = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const ActionButton = styled(Button)`
  width: 100%;
  min-height: 48px;
  border-radius: 12px;

  font: ${({ theme }) => theme.fonts.t5SemiBold};
`;

const FooterRow = styled.div`
  display: flex;
  justify-content: space-between;
`;

const FooterButton = styled.button`
  padding: 8px 0;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const DetailAnchor = styled.a`
  padding: 8px 0;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  text-decoration: none;
`;

// 라우트 경로와 params 타입을 유지하려고 styled(Link) 대신 createLink로 만든다
const DetailLink = createLink(DetailAnchor);
