import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { LITERACY_COLORS } from '@/pages/literacy-quiz/constants/style';
import type { Device } from '@bombom/shared/ui-web';
import ArrowRightIcon from '#/assets/svg/arrow-right.svg';

// 배너는 캐러셀 칸 폭(container)에 비례해 커진다. PC·태블릿은 폭 960px, 모바일은 폭 390px 시안을 기준으로
// px 값을 cqw로 바꾸고, 모바일은 칸 높이 상한(260px)을 넘지 않도록 시안 px를 상한으로 둔다.
const toPcSize = (px: number) => `${(px / 9.6).toFixed(2)}cqw`;
const toMobileSize = (px: number) =>
  `min(${(px / 3.9).toFixed(2)}cqw, ${px}px)`;

const getSize = (device: Device, pcPx: number, mobilePx: number) =>
  device === 'mobile' ? toMobileSize(mobilePx) : toPcSize(pcPx);

const getFontSize = (
  device: Device,
  minPx: number,
  pcPx: number,
  mobilePx: number,
) =>
  device === 'mobile'
    ? `clamp(${minPx}px, ${(mobilePx / 3.9).toFixed(2)}cqw, ${mobilePx}px)`
    : `clamp(${minPx}px, ${toPcSize(pcPx)}, ${pcPx}px)`;

const LiteracyQuizBanner = () => {
  const device = useDevice();
  const isMobileLayout = device === 'mobile';

  return (
    <Container to="/literacy" device={device}>
      <TextWrapper device={device}>
        <Edition device={device}>제1회 봄봄 문해력 평가</Edition>
        <Title device={device}>
          {isMobileLayout ? (
            <>
              나는 얼마나
              <br />
              정확히 읽을까?
            </>
          ) : (
            <>
              설명서, 요금표, 법 조항까지
              <br />
              나는 얼마나 정확히 읽을까?
            </>
          )}
        </Title>
        <Description device={device}>
          {isMobileLayout
            ? '생활 속 글 5문항 · 5분'
            : '생활 속 글 5문항 · 제한 시간 5분'}
        </Description>
        <ActionButton device={device}>
          시험 보러 가기
          <ArrowRightIcon width="1em" height="1em" aria-hidden />
        </ActionButton>
      </TextWrapper>

      <Paper device={device} aria-hidden>
        <PaperHeader device={device}>
          <span>봄봄</span>
          <PaperEdition device={device}>제1회</PaperEdition>
        </PaperHeader>
        <PaperTitleBlock device={device}>
          {!isMobileLayout && (
            <PaperCaption>제1회 봄봄 문해력 평가</PaperCaption>
          )}
          <PaperTitle device={device}>문제지</PaperTitle>
          <PaperSubject device={device}>읽기 영역</PaperSubject>
        </PaperTitleBlock>
        <PaperInfo device={device}>
          <PaperInfoCell device={device}>
            <PaperInfoNumber device={device}>5</PaperInfoNumber>문항
          </PaperInfoCell>
          <PaperInfoCell device={device}>
            <PaperInfoNumber device={device}>5</PaperInfoNumber>분
          </PaperInfoCell>
        </PaperInfo>
        {!isMobileLayout && (
          <PaperLines>
            <PaperLine width="100%" />
            <PaperLine width="82%" />
          </PaperLines>
        )}
      </Paper>

      <Stamp device={device} aria-hidden>
        봄봄
        <br />
        검인
      </Stamp>
    </Container>
  );
};

export default LiteracyQuizBanner;

const Container = styled(Link)<{ device: Device }>`
  overflow: hidden;
  position: relative;
  width: 100%;
  padding: ${({ device }) => {
    if (device === 'mobile') {
      return toMobileSize(24);
    }
    // PC에서는 캐러셀 이전 버튼(왼쪽 8px, 최대 48px)이 배너 위에 떠 있어 글자가 가리지 않게 왼쪽을 더 띄운다.
    if (device === 'pc') {
      return `0 ${toPcSize(56)} 0 80px`;
    }
    return `0 ${toPcSize(56)}`;
  }};
  border-radius: 24px;

  display: flex;
  align-items: ${({ device }) => (device === 'mobile' ? 'stretch' : 'center')};

  background: ${LITERACY_COLORS.desk};
  color: ${LITERACY_COLORS.ink};
`;

const TextWrapper = styled.div<{ device: Device }>`
  position: relative;
  z-index: ${({ theme }) => theme.zIndex.content};

  display: flex;
  gap: ${({ device }) =>
    device === 'mobile'
      ? toMobileSize(12)
      : `clamp(4px, ${toPcSize(20)}, 20px)`};
  flex-direction: column;
  align-items: flex-start;
`;

const Edition = styled.span<{ device: Device }>`
  padding: ${({ device }) =>
    `${getSize(device, 4, 2)} ${getSize(device, 12, 8)}`};
  border: 1.5px solid ${LITERACY_COLORS.ink};

  font: ${({ theme }) => theme.fonts.t5Bold};
  font-size: ${({ device }) => getFontSize(device, 10, 14, 12)};
  line-height: 1.4;
  white-space: nowrap;
`;

const Title = styled.p<{ device: Device }>`
  font: ${({ theme }) => theme.fonts.t12Bold};
  font-size: ${({ device }) => getFontSize(device, 14, 36, 24)};
  line-height: 1.32;
  letter-spacing: -0.02em;
  white-space: nowrap;
`;

const Description = styled.p<{ device: Device }>`
  color: ${LITERACY_COLORS.subDeep};
  font: ${({ theme }) => theme.fonts.t6Regular};
  font-size: ${({ device }) => getFontSize(device, 10, 16, 13)};
  line-height: 1.5;
  white-space: nowrap;
`;

const ActionButton = styled.span<{ device: Device }>`
  height: ${({ device }) =>
    device === 'mobile'
      ? `clamp(36px, ${(44 / 3.9).toFixed(2)}cqw, 44px)`
      : `clamp(28px, ${toPcSize(48)}, 48px)`};
  margin-top: ${({ device }) => (device === 'mobile' ? 'auto' : '0')};
  padding: 0 ${({ device }) => getSize(device, 24, 16)};
  border-radius: 12px;

  display: inline-flex;
  gap: ${({ device }) => getSize(device, 8, 6)};
  align-items: center;

  background: ${LITERACY_COLORS.ink};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t6Bold};
  font-size: ${({ device }) => getFontSize(device, 11, 16, 14)};
  white-space: nowrap;
`;

const Paper = styled.div<{ device: Device }>`
  position: absolute;
  top: ${({ device }) => getSize(device, 36, 40)};
  right: ${({ device }) =>
    device === 'mobile' ? `calc(-1 * ${toMobileSize(12)})` : toPcSize(64)};
  width: ${({ device }) => getSize(device, 300, 168)};
  height: ${({ device }) => getSize(device, 360, 240)};
  padding: ${({ device }) =>
    `${getSize(device, 24, 16)} ${getSize(device, 24, 16)} 0`};
  box-shadow:
    0 2px 6px rgb(0 0 0 / 12%),
    0 16px 32px rgb(27 23 20 / 10%);

  display: flex;
  gap: ${({ device }) => getSize(device, 18, 12)};
  flex-direction: column;

  background: ${LITERACY_COLORS.paper};

  box-sizing: border-box;

  transform: rotate(${({ device }) => (device === 'mobile' ? -5 : -4)}deg);
`;

const PaperHeader = styled.div<{ device: Device }>`
  display: flex;
  align-items: center;
  justify-content: space-between;

  font: ${({ theme }) => theme.fonts.t3Bold};
  font-size: ${({ device }) => getSize(device, 13, 10)};
  line-height: 1.4;
`;

const PaperEdition = styled.span<{ device: Device }>`
  padding: ${({ device }) => `${getSize(device, 2, 1)} ${getSize(device, 8, 6)}`};
  border: ${({ device }) => (device === 'mobile' ? '1px' : '1.5px')} solid
    ${LITERACY_COLORS.ink};
`;

const PaperTitleBlock = styled.div<{ device: Device }>`
  padding-bottom: ${({ device }) => getSize(device, 16, 10)};
  border-bottom: ${({ device }) => (device === 'mobile' ? '1.5px' : '2px')}
    solid ${LITERACY_COLORS.ink};

  display: flex;
  gap: ${({ device }) => getSize(device, 4, 2)};
  flex-direction: column;
  align-items: center;
`;

const PaperCaption = styled.span`
  color: ${LITERACY_COLORS.sub};
  font: ${({ theme }) => theme.fonts.t3Regular};
  font-size: ${toPcSize(13)};
  line-height: 1.4;
`;

const PaperTitle = styled.span<{ device: Device }>`
  font: ${({ theme }) => theme.fonts.t16Bold};
  font-size: ${({ device }) => getSize(device, 56, 36)};
  line-height: 1.1;
  letter-spacing: -0.04em;
`;

const PaperSubject = styled.span<{ device: Device }>`
  font: ${({ theme }) => theme.fonts.t4Bold};
  font-size: ${({ device }) => getSize(device, 15, 11)};
  line-height: 1.4;
`;

const PaperInfo = styled.div<{ device: Device }>`
  border: ${({ device }) => (device === 'mobile' ? '1px' : '1.5px')} solid
    ${LITERACY_COLORS.ink};

  display: grid;

  grid-template-columns: repeat(2, minmax(0, 1fr));
`;

const PaperInfoCell = styled.span<{ device: Device }>`
  padding: ${({ device }) => getSize(device, 10, 4)} 0;

  font: ${({ theme }) => theme.fonts.t4Regular};
  font-size: ${({ device }) => getSize(device, 15, 11)};
  line-height: 1.4;
  text-align: center;

  &:first-of-type {
    border-right: ${({ device }) => (device === 'mobile' ? '1px' : '1.5px')}
      solid ${LITERACY_COLORS.ink};
  }
`;

const PaperInfoNumber = styled.b<{ device: Device }>`
  margin-right: ${({ device }) => getSize(device, 4, 2)};

  font: ${({ theme }) => theme.fonts.t10Bold};
  font-size: ${({ device }) => getSize(device, 26, 18)};
  line-height: 1;
`;

const PaperLines = styled.div`
  display: flex;
  gap: ${toPcSize(10)};
  flex-direction: column;
`;

const PaperLine = styled.span<{ width: string }>`
  width: ${({ width }) => width};
  height: ${toPcSize(8)};

  background: ${LITERACY_COLORS.line};
`;

const Stamp = styled.span<{ device: Device }>`
  position: absolute;
  top: ${({ device }) => getSize(device, 196, 156)};
  right: ${({ device }) => getSize(device, 300, 120)};
  width: ${({ device }) => getSize(device, 92, 64)};
  height: ${({ device }) => getSize(device, 92, 64)};
  border: ${({ device }) => (device === 'mobile' ? '2.5px' : '3px')} solid
    ${LITERACY_COLORS.stamp};
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background: rgb(251 250 245 / 35%);
  color: ${LITERACY_COLORS.stamp};
  font: ${({ theme }) => theme.fonts.t7Bold};
  font-size: ${({ device }) => getSize(device, 20, 14)};
  line-height: 1.1;
  text-align: center;

  transform: rotate(-14deg);
`;
