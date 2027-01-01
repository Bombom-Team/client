import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import Badge from '@/components/Badge/Badge';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import { useNewsletterCategoryName } from '@/hooks/useNewsletterCategoryName';
import { useLocale } from '@/libs/i18n/useLocale';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { openExternalLink } from '@/utils/externalLink';
import type { ReactNode } from 'react';
import HomeIcon from '#/assets/svg/home.svg';

const IMAGE_SIZE = 56;

interface SheetAction {
  label: string;
  onClick: () => void;
  // 사용자가 직접 마무리해야 하는 동작만 주황으로 채운다
  isAttention?: boolean;
  disabled?: boolean;
}

interface SubscriptionSheetProps {
  // 시트를 여는 Modal의 aria-labelledby와 연결할 제목 id
  titleId: string;
  newsletterId: number;
  imageUrl?: string;
  name: string;
  description?: string;
  // 동작 버튼 대신 또는 함께 보여 줄 상태 안내(취소 중, 봄봄에서 취소할 수 없음 등)
  notice?: ReactNode;
  actions?: SheetAction[];
  onClose: () => void;
}

// 구독 뉴스레터 목록에서 줄을 누르면 아래에서 올라온다.
// 뉴스레터 상세의 정보와 소개를 보여 주고, 그 아래에 구독 수정·취소를 둔다.
const SubscriptionSheet = ({
  titleId,
  newsletterId,
  imageUrl,
  name,
  description,
  notice,
  actions = [],
  onClose,
}: SubscriptionSheetProps) => {
  const { t } = useTranslation();
  const language = useLocale();
  const getCategoryName = useNewsletterCategoryName();
  const { data: newsletter } = useQuery(
    queries.newsletterDetail({ id: newsletterId, language }),
  );

  const openMainSite = () => {
    if (!newsletter) return;
    trackPostHogEvent('newsletter_website_clicked', {
      newsletter_id: newsletterId,
    });
    openExternalLink(newsletter.mainPageUrl);
  };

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
          <TitleRow>
            <Name id={titleId}>{name}</Name>
            {newsletter?.mainPageUrl && (
              <HomeButton
                type="button"
                onClick={openMainSite}
                aria-label={t('newsletterDetail.mainSiteDescription')}
              >
                <StyledHomeIcon aria-hidden="true" />
              </HomeButton>
            )}
          </TitleRow>
          {newsletter && (
            <MetaRow>
              <Badge text={getCategoryName(newsletter.category)} />
              <IssueCycle>
                {t('newsletterDetail.issueCycle', {
                  issueCycle: newsletter.issueCycle,
                })}
              </IssueCycle>
            </MetaRow>
          )}
        </HeaderInfo>
      </Header>

      <Description>{newsletter?.description ?? description}</Description>

      {notice && <Notice>{notice}</Notice>}
      {actions.length > 0 && (
        <ActionList>
          {actions.map(({ label, onClick, isAttention, disabled }) => (
            <ActionButton
              key={label}
              variant={isAttention ? 'filled' : 'outlined'}
              disabled={disabled}
              onClick={onClick}
            >
              {label}
            </ActionButton>
          ))}
        </ActionList>
      )}

      {/* 화면에서는 바깥을 눌러 닫는다. 초점이 시트 안에 갇히는 스크린리더 사용자를 위해서만 닫기를 둔다 */}
      <ScreenReaderCloseButton type="button" onClick={onClose}>
        {t('my.subscriptions.close')}
      </ScreenReaderCloseButton>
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

  word-break: keep-all;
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
  border-radius: 12px;

  flex-shrink: 0;

  object-fit: cover;
`;

const HeaderInfo = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const TitleRow = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;

const Name = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const HomeButton = styled.button`
  padding: 4px;

  display: flex;
  flex-shrink: 0;
`;

const StyledHomeIcon = styled(HomeIcon)`
  width: 20px;
  height: 20px;

  fill: ${({ theme }) => theme.colors.primaryBomBom};
`;

const MetaRow = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;

  font: ${({ theme }) => theme.fonts.t4Regular};
`;

const IssueCycle = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const Notice = styled.p`
  padding: 12px 16px;
  border-radius: 12px;

  background-color: ${({ theme }) => theme.colors.backgroundHover};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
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

const ScreenReaderCloseButton = styled.button`
  overflow: hidden;
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;

  white-space: nowrap;

  clip: rect(0, 0, 0, 0);
`;
