import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useImpressionOnce } from '@/hooks/useImpressionOnce';
import { trackRankingComingSoonImpression } from '@/libs/googleAnalytics/rankingAnalytics';
import LockIcon from '#/assets/svg/lock.svg';

// 가려진 순위표 한 줄의 이름·설명 막대 너비(%). 실제 순위 데이터가 아니다.
const PREVIEW_ROW_WIDTHS = [
  { name: 62, description: 34 },
  { name: 48, description: 40 },
  { name: 70, description: 28 },
  { name: 40, description: 36 },
  { name: 56, description: 32 },
  { name: 66, description: 44 },
  { name: 44, description: 32 },
  { name: 58, description: 36 },
];

// 두 언어에서 같은 글자를 쓴다.
const COMING_SOON_LABEL = 'COMING SOON';

const COMING_SOON_IMPRESSION_THRESHOLD = 0.5;

const RankingComingSoon = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';
  const containerRef = useRef<HTMLElement>(null);

  useImpressionOnce({
    targetRef: containerRef,
    threshold: COMING_SOON_IMPRESSION_THRESHOLD,
    onImpression: () => trackRankingComingSoonImpression(device),
  });

  return (
    <Container ref={containerRef}>
      <PreviewTabs aria-hidden="true">
        <PreviewTab selected>
          {t('ranking.comingSoon.preview.readingKing')}
        </PreviewTab>
        <PreviewTab selected={false}>
          {t('ranking.comingSoon.preview.newsletter')}
        </PreviewTab>
        <PreviewTab selected={false}>
          {t('ranking.comingSoon.preview.league')}
        </PreviewTab>
      </PreviewTabs>

      <PreviewArea>
        <PreviewList aria-hidden="true">
          {PREVIEW_ROW_WIDTHS.map(({ name, description }, index) => (
            <PreviewRow key={index}>
              <PreviewRank>{index + 1}</PreviewRank>
              <PreviewAvatar />
              <PreviewText>
                <PreviewBar width={name} />
                <PreviewBar width={description} />
              </PreviewText>
              <PreviewCount />
            </PreviewRow>
          ))}
        </PreviewList>
        <PreviewFade />

        <NoticeCard isPC={isPC}>
          <LockCircle>
            <LockIcon width={20} height={24} />
          </LockCircle>
          <OpenDate>{t('ranking.comingSoon.openDate')}</OpenDate>
          <ComingSoonText isPC={isPC}>{COMING_SOON_LABEL}</ComingSoonText>
        </NoticeCard>
      </PreviewArea>
    </Container>
  );
};

export default RankingComingSoon;

const Container = styled.section`
  width: 100%;
  max-width: 720px;

  display: flex;
  gap: 16px;
  flex-direction: column;
  align-self: center;
`;

const PreviewTabs = styled.div`
  padding: 4px;
  border-radius: 32px;

  display: flex;
  gap: 4px;

  background: ${({ theme }) => theme.colors.dividers};
`;

const PreviewTab = styled.span<{ selected: boolean }>`
  height: 40px;
  border-radius: 32px;
  box-shadow: ${({ selected }) =>
    selected ? '0 1px 3px rgb(0 0 0 / 12%)' : 'none'};

  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;

  background: ${({ selected, theme }) =>
    selected ? theme.colors.white : 'transparent'};
  color: ${({ selected, theme }) =>
    selected ? theme.colors.textPrimary : theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t4Bold};
`;

const PreviewArea = styled.div`
  position: relative;
`;

const PreviewList = styled.ol`
  filter: blur(2px);
`;

const PreviewRow = styled.li`
  height: 64px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: 12px;
  align-items: center;
`;

const PreviewRank = styled.span`
  width: 24px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Bold};
  text-align: center;
`;

const PreviewAvatar = styled.span`
  width: 40px;
  height: 40px;
  border-radius: 50%;

  flex-shrink: 0;

  background: ${({ theme }) => theme.colors.stroke};
`;

const PreviewText = styled.span`
  display: flex;
  gap: 8px;
  flex: 1;
  flex-direction: column;
`;

const PreviewBar = styled.span<{ width: number }>`
  width: ${({ width }) => width}%;
  height: 12px;
  border-radius: 8px;

  background: ${({ theme }) => theme.colors.stroke};
`;

const PreviewCount = styled.span`
  width: 44px;
  height: 12px;
  border-radius: 8px;

  flex-shrink: 0;

  background: ${({ theme }) => theme.colors.stroke};
`;

const PreviewFade = styled.div`
  position: absolute;

  background: linear-gradient(
    to bottom,
    transparent 0%,
    ${({ theme }) => theme.colors.white} 100%
  );

  inset: 0;
`;

const NoticeCard = styled.div<{ isPC: boolean }>`
  position: absolute;
  top: 44%;
  left: 50%;
  z-index: ${({ theme }) => theme.zIndex.content};
  width: ${({ isPC }) => (isPC ? '320px' : '264px')};
  padding: 28px 20px 24px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 24px;
  box-shadow: 0 12px 36px rgb(0 0 0 / 14%);

  display: flex;
  gap: 12px;
  flex-direction: column;
  align-items: center;

  background: ${({ theme }) => theme.colors.white};
  text-align: center;

  transform: translate(-50%, -50%);
`;

const LockCircle = styled.span`
  width: 52px;
  height: 52px;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background: ${({ theme }) => theme.colors.primaryInfo};
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const OpenDate = styled.span`
  padding: 4px 12px;
  border-radius: 12px;

  background: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t3Bold};
`;

const ComingSoonText = styled.p<{ isPC: boolean }>`
  font: ${({ isPC, theme }) =>
    isPC ? theme.fonts.t12Bold : theme.fonts.t10Bold};
  letter-spacing: 0.03em;
`;
