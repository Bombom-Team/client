import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Gift } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import EmptyState from '@/components/EmptyState/EmptyState';
import { useLocale } from '@/libs/i18n/useLocale';
import { observeExposure } from '@/libs/posthog/exposure';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import { formatMonthDayLabel } from '@/utils/date';

const COUPON_IMAGE_BASE_URL = 'https://www.bombom.news/';

const RewardsSection = () => {
  const { t } = useTranslation();
  const locale = useLocale();
  const device = useDevice();
  const isPC = device === 'pc';

  const getIssuedAtParams = (issuedAt: string) => {
    const date = new Date(issuedAt);

    return {
      date: formatMonthDayLabel(date.getMonth() + 1, date.getDate(), locale),
      time: `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`,
    };
  };
  const { data: coupons, isLoading } = useQuery(queries.myCoupons());

  useTrackedView('rewards_viewed', { count: coupons?.length }, !!coupons);
  if (isLoading) {
    return (
      <Container
        ref={observeExposure('my_page_section_viewed', { section: 'rewards' })}
        isPC={isPC}
      >
        <Title>{t('my.rewards.title')}</Title>
        <Description>{t('my.rewards.loading')}</Description>
      </Container>
    );
  }

  return (
    <Container
      ref={observeExposure('my_page_section_viewed', { section: 'rewards' })}
      isPC={isPC}
    >
      <Title>{t('my.rewards.title')}</Title>
      {!coupons || coupons.length === 0 ? (
        <EmptyState
          icon={Gift}
          title={t('my.rewards.empty')}
          description={t('my.rewards.emptyLead')}
        />
      ) : (
        <CouponList>
          {coupons.map((coupon, index) => {
            return (
              <CouponItem
                ref={observeExposure('reward_coupon_viewed', {
                  position: index + 1,
                })}
                key={`${coupon.couponName}-${coupon.issuedAt}`}
              >
                <CouponImage
                  src={`${COUPON_IMAGE_BASE_URL}${coupon.imageUrl}`}
                  alt={t('my.rewards.couponAlt')}
                />
                <IssuedAt>
                  {t('my.rewards.issuedAt', getIssuedAtParams(coupon.issuedAt))}
                </IssuedAt>
              </CouponItem>
            );
          })}
        </CouponList>
      )}
    </Container>
  );
};

export default RewardsSection;

// 모바일은 마이페이지에서 들어가는 화면들과 제목 아래 간격(20px)을 맞춘다.
// 빈 화면이 남은 높이의 가운데에 오도록 남은 높이를 채운다
const Container = styled.section<{ isPC: boolean }>`
  width: 100%;

  display: flex;
  gap: ${({ isPC }) => (isPC ? 8 : 20)}px;
  flex: 1;
  flex-direction: column;
`;

const Title = styled.h2`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t9Bold};
`;

const Description = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const CouponList = styled.div`
  width: 100%;

  display: grid;
  gap: 16px;

  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
`;

const CouponItem = styled.div`
  width: 100%;
  padding: 12px;
  border: ${({ theme }) => `1px solid ${theme.colors.stroke}`};
  border-radius: 12px;

  display: flex;
  gap: 10px;
  flex-direction: column;
  align-items: center;
`;

const CouponImage = styled.img`
  width: 100%;
  height: auto;
  border-radius: 8px;
`;

const IssuedAt = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;
