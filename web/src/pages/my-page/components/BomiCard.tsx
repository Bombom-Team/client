import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MY_PAGE_ICON_STROKE_WIDTH } from '../constants/icon';
import { queries } from '@/apis/queries';
import BomiAvatar from '@/components/BomiAvatar/BomiAvatar';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

// PC 마이페이지 사이드바의 봄이 꾸미기 진입 카드. 위치·여백을 갖지 않아 다른 곳으로 옮기기 쉽다.
const BomiCard = () => {
  const { t } = useTranslation();
  const { data: bomi } = useQuery(queries.myBomi());
  const { data: catalogItems } = useQuery(queries.bomiItems());

  // 아이템 카탈로그가 없으면 봄이를 그릴 수 없어 카드를 숨긴다
  if (!bomi || !catalogItems || catalogItems.length === 0) return null;

  const handleClick = () => {
    trackPostHogEvent('navigation_clicked', {
      section: 'bomi',
      location: 'sidebar',
      trigger: 'link',
    });
  };

  return (
    <Container to="/my/bomi" onClick={handleClick}>
      <Thumbnail aria-hidden>
        <BomiAvatar pose={bomi.pose} items={bomi.items} size={76} isBlinking />
      </Thumbnail>
      <TextWrapper>
        <Title>{t('bomi.title')}</Title>
        <Description>{t('bomi.cardDescription')}</Description>
      </TextWrapper>
      <ChevronRight
        size={20}
        strokeWidth={MY_PAGE_ICON_STROKE_WIDTH}
        aria-hidden
      />
    </Container>
  );
};

export default BomiCard;

const Container = styled(Link)`
  overflow: hidden;
  min-height: 88px;
  padding-right: 12px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 16px;

  display: flex;
  gap: 16px;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.icons};

  -webkit-tap-highlight-color: transparent;

  text-decoration: none;
  transition: background-color 0.2s ease;

  &:active {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

const Thumbnail = styled.div`
  width: 104px;

  display: flex;
  flex-shrink: 0;
  align-items: flex-end;
  align-self: stretch;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryInfo};
`;

const TextWrapper = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px;
  flex: 1;
  flex-direction: column;
`;

const Title = styled.strong`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const Description = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;
