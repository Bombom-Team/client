import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { recapFontSize } from '@/utils/recapFontSize';
import bomiBearImage from '#/assets/avif/today-banner-bomi-bear.avif';
import bomiCoatImage from '#/assets/avif/today-banner-bomi-coat.avif';
import bomiPajamaImage from '#/assets/avif/today-banner-bomi-pajama.avif';

// 둘러보기 큰 배너에서 봄이를 꾸밀 수 있다는 것을 알리고 꾸미기 화면으로 보낸다.
// 차림이 다른 봄이 셋을 겹쳐 옷을 갈아입힐 수 있다는 것을 보여 준다.
const BomiMainBanner = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const isPhone = device === 'mobile';

  return (
    <Container to="/my/bomi">
      <Content isPhone={isPhone}>
        <Label>{t('bomi.title')}</Label>
        <Title isPhone={isPhone}>{t('bomi.bannerTitle')}</Title>
        <Action>
          {t('bomi.bannerAction')}
          <ChevronRight size="1.2em" strokeWidth={2.6} aria-hidden />
        </Action>
      </Content>
      <Illustration isPhone={isPhone} aria-hidden>
        <SideBomi src={bomiCoatImage} alt="" side="left" isPhone={isPhone} />
        <SideBomi src={bomiBearImage} alt="" side="right" isPhone={isPhone} />
        <FrontBomi src={bomiPajamaImage} alt="" isPhone={isPhone} />
      </Illustration>
    </Container>
  );
};

export default BomiMainBanner;

const Container = styled(Link)`
  overflow: hidden;
  position: relative;
  width: 100%;
  padding: 0 9%;
  border-radius: 24px;
  box-shadow: ${({ theme }) => `inset 0 0 0 1px ${theme.colors.primaryBomBom}26`};

  display: flex;
  align-items: center;
  justify-content: space-between;

  background: linear-gradient(
    110deg,
    ${({ theme }) => theme.colors.primaryInfo} 0%,
    ${({ theme }) => theme.colors.white} 55%,
    ${({ theme }) => theme.colors.primaryInfo} 100%
  );
  color: ${({ theme }) => theme.colors.textPrimary};

  @container (width <= 560px) {
    padding: 0 6%;
    border-radius: 16px;
  }
`;

const Content = styled.div<{ isPhone: boolean }>`
  --label-limit: ${({ isPhone }) => (isPhone ? 'min(5cqw, 1.25rem)' : '2.6cqw')};
  --title-limit: ${({ isPhone }) => (isPhone ? 'min(8cqw, 36px)' : '5.5cqw')};

  min-width: 0;

  display: flex;
  flex-direction: column;
  align-items: flex-start;
`;

const Label = styled.span`
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t5Bold};

  /* 리캡 배너와 같이, 캐러셀 높이가 고정되어 큰 글자 배율과 배너 폭을 함께 고려한다. */
  font-size: min(var(--label-limit), ${recapFontSize(0.75, 0.5, '1cqw', 1.25)});
  line-height: 1.3;
`;

const Title = styled.strong<{ isPhone: boolean }>`
  margin: ${({ isPhone }) => (isPhone ? '2cqw 0 4cqw' : '1.2cqw 0 2.4cqw')};

  font: ${({ theme }) => theme.fonts.t13Bold};
  font-size: min(var(--title-limit), ${({ isPhone }) =>
    isPhone
      ? recapFontSize(1, 0.875, '1.9cqw', 1.5)
      : recapFontSize(1, 0.875, '3.15cqw', 2.75)});
  line-height: 1.19;

  word-break: keep-all;
`;

const Action = styled.span`
  padding: clamp(8px, 1.05cqw, 12px) clamp(12px, 2.1cqw, 20px);
  border-radius: 24px;
  box-shadow: 0 4px 12px rgb(254 94 4 / 18%);

  display: inline-flex;
  gap: 4px;
  align-items: center;

  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t5Bold};
  font-size: min(var(--label-limit), ${recapFontSize(0.75, 0.5, '1cqw', 1)});
  line-height: 1.3;
  white-space: nowrap;
`;

// 봄이 이미지(300×410)를 겹쳐 놓는 자리. 배너 높이를 채우고, 봄이 아래쪽은 배너 밖으로 넘겨 잘리게 한다.
// 앞 봄이가 가운데, 옆 봄이 둘이 뒤로 절반쯤 숨는다. 휴대폰 배너는 세로가 길어 봄이를 더 크게 그린다.
const Illustration = styled.div<{ isPhone: boolean }>`
  position: relative;
  width: ${({ isPhone }) => (isPhone ? '48cqw' : '40cqw')};

  flex-shrink: 0;
  align-self: stretch;
`;

const SideBomi = styled.img<{ side: 'left' | 'right'; isPhone: boolean }>`
  position: absolute;
  right: ${({ side, isPhone }) =>
    side === 'right' ? (isPhone ? '-8%' : '0') : 'auto'};
  bottom: ${({ isPhone }) => (isPhone ? '-12%' : '-20%')};
  left: ${({ side, isPhone }) =>
    side === 'left' ? (isPhone ? '-8%' : '0') : 'auto'};
  width: ${({ isPhone }) => (isPhone ? '60%' : '50%')};
`;

const FrontBomi = styled.img<{ isPhone: boolean }>`
  position: absolute;
  bottom: ${({ isPhone }) => (isPhone ? '-8%' : '-16%')};
  left: ${({ isPhone }) => (isPhone ? '12%' : '18%')};
  z-index: ${({ theme }) => theme.zIndex.content};
  width: ${({ isPhone }) => (isPhone ? '76%' : '64%')};
`;
