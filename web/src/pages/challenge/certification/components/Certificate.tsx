import { Flex, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Certificate } from '../types/certificate';
import {
  APP_FONT_SCALE_VARIABLE,
  WEBVIEW_TEXT_ZOOM_VARIABLE,
} from '@/libs/webview/appFontScale';
import { formatDate } from '@/utils/date';
import type { CertificateMedal } from '../types/certificate';
import type { Device } from '@bombom/shared/ui-web';
import certificateFrameBronze from '#/assets/avif/certificate-frame-bronze.avif';
import certificateFrameGold from '#/assets/avif/certificate-frame-gold.avif';
import certificateFrameSilver from '#/assets/avif/certificate-frame-silver.avif';

const FRAME_IMAGE: Partial<Record<CertificateMedal, string>> = {
  GOLD: certificateFrameGold,
  SILVER: certificateFrameSilver,
  BRONZE: certificateFrameBronze,
};

const MEDAL_LABEL: Record<CertificateMedal, string> = {
  GOLD: '금메달',
  SILVER: '은메달',
  BRONZE: '동메달',
  FAIL: '',
};

const getMedalDescription = (
  medal: CertificateMedal,
  medalCondition: number,
  challengeName: string,
  generation: number,
) => {
  const firstLine = `위 사람은 봄봄에서 진행한 ${challengeName} ${generation}기에`;

  switch (medal) {
    case 'GOLD':
      return `${firstLine}\n단 하루의 결석 없이 모든 일정을 성실히 완료하였으므로\n이 ${MEDAL_LABEL[medal]} 수료증을 수여합니다.`;
    case 'SILVER':
      return `${firstLine}\n전체 일정 중 ${medalCondition}% 이상을 성실히 완료하였으므로\n이 ${MEDAL_LABEL[medal]} 수료증을 수여합니다.`;
    case 'BRONZE':
      return `${firstLine}\n전체 일정 중 ${medalCondition}% 이상을 성실히 완료하였으므로\n이 ${MEDAL_LABEL[medal]} 수료증을 수여합니다.`;
  }
};

type CertificateProps = Certificate;

const Certificate = ({
  nickname,
  challengeName,
  generation,
  startDate,
  endDate,
  medal,
  medalCondition,
}: CertificateProps) => {
  const device = useDevice();
  const isMobile = device === 'mobile';

  const formattedStartDate = formatDate(new Date(startDate));
  const formattedEndDate = formatDate(new Date(endDate));

  const issuedDate = new Date(endDate);
  issuedDate.setDate(issuedDate.getDate() + 1);
  const formattedIssuedDate = formatDate(issuedDate);

  const frameImage = FRAME_IMAGE[medal];

  return (
    <Container device={device}>
      {frameImage && <FrameImage src={frameImage} alt="" />}
      <Content isMobile={isMobile}>
        <Main isMobile={isMobile}>
          <Flex align="flex-start">
            <NicknameText>{nickname}</NicknameText>
          </Flex>

          <MetaList>
            <MetaLine isMobile={isMobile}>
              <MetaLabel>프로그램</MetaLabel>
              <MetaValue>{challengeName}</MetaValue>
            </MetaLine>
            <MetaLine isMobile={isMobile}>
              <MetaLabel>기수</MetaLabel>
              <MetaValue>{generation}기</MetaValue>
            </MetaLine>
            <MetaLine isMobile={isMobile}>
              <MetaLabel>기간</MetaLabel>
              <MetaValue>
                {formattedStartDate} ~ {formattedEndDate}
              </MetaValue>
            </MetaLine>
          </MetaList>

          <Description isMobile={isMobile}>
            {getMedalDescription(
              medal,
              medalCondition,
              challengeName,
              generation,
            )}
          </Description>
        </Main>

        <Bottom>
          <IssuedDate isMobile={isMobile}>{formattedIssuedDate}</IssuedDate>
        </Bottom>
      </Content>
    </Container>
  );
};

export default Certificate;

/*
 * 수료증은 틀 그림 위에 글자를 올린 고정 배치라, 앱에서 글자가 커지면 틀을 벗어난다.
 * - OS 글자 배율: rem을 그만큼 나눠 되돌린다(fixedRem).
 * - Android WebView 글자 확대: font-size를 나눠 줄이면 WebView 최소 글자 크기(8px)에 걸려 작은 글자가 줄지 않는다.
 *   그래서 Content를 확대 배율만큼 크게 그린 뒤 transform으로 줄이고, 그 안의 px 길이는 같은 배율로 키운다(fixedPx).
 */
const TEXT_ZOOM = `var(${WEBVIEW_TEXT_ZOOM_VARIABLE}, 1)`;
const APP_FONT_SCALE = `var(${APP_FONT_SCALE_VARIABLE}, 1)`;

const fixedPx = (px: number) => `calc(${px}px * ${TEXT_ZOOM})`;
const fixedRem = (rem: number) =>
  `calc(${rem}rem * ${TEXT_ZOOM} / ${APP_FONT_SCALE})`;

const Container = styled.div<{ device: Device }>`
  overflow: hidden;
  position: relative;
  width: 100%;
  min-width: 300px;
  max-width: ${({ device }) => {
    if (device === 'pc') return '520px';
    if (device === 'tablet') return '450px';
    return '360px';
  }};
`;

const FrameImage = styled.img`
  width: 100%;
  display: block;
`;

const Content = styled.div<{ isMobile: boolean }>`
  position: absolute;
  top: 0;
  left: 0;
  width: calc(100% * ${TEXT_ZOOM});
  height: calc(100% * ${TEXT_ZOOM});

  display: flex;
  gap: ${({ isMobile }) => fixedPx(isMobile ? 10 : 24)};
  flex-direction: column;
  align-items: center;
  justify-content: center;

  transform: scale(calc(1 / ${TEXT_ZOOM}));
  transform-origin: 0 0;
`;

const Main = styled.div<{ isMobile: boolean }>`
  display: flex;
  gap: ${({ isMobile }) => (isMobile ? '0px' : fixedPx(16))};
  flex-direction: column;
  align-items: flex-start;
`;

const NicknameText = styled.span`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t11Bold};
  font-size: clamp(${fixedRem(1.175)}, 3.5vw, ${fixedRem(1.75)});
  line-height: ${fixedRem(2.375)};
`;

const MetaList = styled.div`
  display: flex;
  gap: ${fixedPx(6)};
  flex-direction: column;
`;

const MetaLine = styled.div<{ isMobile: boolean }>`
  display: flex;
  gap: ${fixedPx(8)};

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  font-size: clamp(${fixedRem(0.65)}, 1.5vw, ${fixedRem(0.875)});
  line-height: ${fixedRem(1.1875)};
`;

const MetaLabel = styled.span`
  width: ${fixedPx(64)};
  font-weight: 600;
`;

const MetaValue = styled.span`
  font-weight: 600;
`;

const Description = styled.p<{ isMobile: boolean }>`
  max-width: ${fixedPx(360)};
  margin: ${({ isMobile }) => `${fixedPx(isMobile ? 8 : 12)} 0 0`};

  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: clamp(${fixedRem(0.6875)}, 1.8vw, ${fixedRem(1)});
  line-height: 1.4;
`;

const Bottom = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const IssuedDate = styled.div<{ isMobile: boolean }>`
  flex: 1;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  font-size: clamp(${fixedRem(0.65)}, 1.5vw, ${fixedRem(0.875)});
  line-height: ${fixedRem(1.1875)};
  text-align: center;
`;
