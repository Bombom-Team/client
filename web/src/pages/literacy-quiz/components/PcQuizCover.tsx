import styled from '@emotion/styled';
import ChallengeCard from './ChallengeCard';
import CountUpNumber from './CountUpNumber';
import CoverRanking from './CoverRanking';
import { STAMP_PRESS } from '../constants/keyframes';
import { LITERACY_COLORS, LITERACY_FONTS } from '../constants/style';
import { useCountUp } from '../hooks/useCountUp';
import { getChallengerCount } from '../utils/getChallengerCount';
import type {
  GetLiteracyQuizChallengeResponse,
  GetLiteracyQuizRankingResponse,
  GetLiteracyQuizSummaryResponse,
} from '@/apis/literacyQuiz/literacyQuiz.api';
import logo from '#/assets/avif/logo.avif';

interface PcQuizCoverProps {
  summary: GetLiteracyQuizSummaryResponse | undefined;
  ranking: GetLiteracyQuizRankingResponse | undefined;
  challenge: GetLiteracyQuizChallengeResponse | undefined;
  isStarting: boolean;
  onStart: () => void;
}

// PC 시작 화면: 가로로 넓은 시험지 표지
const PcQuizCover = ({
  summary,
  ranking,
  challenge,
  isStarting,
  onStart,
}: PcQuizCoverProps) => {
  const challengerCount = getChallengerCount(summary);
  const { value: countedValue, isDone: isCounted } = useCountUp({
    target: challengerCount,
  });

  return (
    <Container>
      <Paper>
        <BrandRow>
          <Brand>
            <BrandLogo src={logo} alt="" />
            봄봄
          </Brand>
          <Edition>제1회</Edition>
        </BrandRow>
        {challenge && (
          <ChallengeWrapper>
            <ChallengeCard
              nickname={challenge.nickname}
              correctCount={challenge.correctCount}
              elapsedSeconds={challenge.elapsedSeconds}
            />
          </ChallengeWrapper>
        )}
        <TitleBlock>
          <TitleCaption>제1회 봄봄 문해력 평가</TitleCaption>
          <Title>문제지</Title>
          <Subject>읽기 영역</Subject>
        </TitleBlock>
        <InfoRow>
          <InfoCell>
            <InfoNumber>5</InfoNumber>문항
          </InfoCell>
          <InfoCell>
            <InfoNumber>5</InfoNumber>분
          </InfoCell>
          {challengerCount > 0 && (
            <ParticipantRow>
              <ParticipantLabel>응시 인원</ParticipantLabel>
              <ParticipantValue>
                <ParticipantNumber>
                  <CountUpNumber
                    value={countedValue}
                    finalValue={challengerCount}
                  />
                </ParticipantNumber>
                명
                <StampSlot>
                  {isCounted && <Stamp aria-hidden="true">돌파!</Stamp>}
                </StampSlot>
              </ParticipantValue>
            </ParticipantRow>
          )}
        </InfoRow>
        <StartButton type="button" onClick={onStart} disabled={isStarting}>
          {challenge ? '도전 받고 시작하기' : '시험 시작하기'}
          <StartTime>5:00</StartTime>
        </StartButton>
        {!challenge && (
          <RankingWrapper>
            <CoverRanking ranking={ranking} />
          </RankingWrapper>
        )}
      </Paper>
    </Container>
  );
};

export default PcQuizCover;

const Container = styled.div`
  padding: 32px 0;

  display: grid;
  flex: 1;

  overflow-y: auto;
  place-items: center;
`;

const Paper = styled.div`
  width: 620px;
  max-width: calc(100vw - 48px);
  padding: 36px 52px 32px;
  box-shadow: 0 2px 10px rgb(0 0 0 / 12%);

  display: grid;
  gap: 20px;

  background: ${LITERACY_COLORS.paper};
  color: ${LITERACY_COLORS.ink};
  font-family: ${LITERACY_FONTS.head};
`;

const BrandRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  font: 700 14px ${LITERACY_FONTS.head};
`;

const Brand = styled.span`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const BrandLogo = styled.img`
  width: 24px;
  height: 24px;
  border-radius: 8px;
`;

const Edition = styled.em`
  padding: 2px 8px;
  border: 1.5px solid ${LITERACY_COLORS.ink};

  font-style: normal;
  font-size: 13px;
`;

const ChallengeWrapper = styled.div`
  width: 100%;
  max-width: 420px;
  margin: 8px auto 0;

  container-type: inline-size;
`;

// 순위표는 시작 버튼 아래에 둬서 버튼이 첫 화면 밖으로 밀리지 않게 한다.
// 순위표 크기는 휴대폰 화면 너비(cqw) 기준이라 PC에서는 이 틀의 너비를 기준으로 삼는다.
const RankingWrapper = styled.div`
  margin-top: 8px;

  container-type: inline-size;
`;

const TitleBlock = styled.div`
  padding: 20px 0 24px;
  border-top: 3px double ${LITERACY_COLORS.ink};
  border-bottom: 3px double ${LITERACY_COLORS.ink};

  display: grid;
  gap: 12px;
  justify-items: center;
`;

const TitleCaption = styled.small`
  font: 700 15px ${LITERACY_FONTS.head};
`;

const Title = styled.b`
  padding: 6px 14px 10px 30px;
  border: 2.5px solid ${LITERACY_COLORS.ink};

  font: 700 50px/1.1 ${LITERACY_FONTS.head};
  letter-spacing: 0.32em;
`;

const Subject = styled.span`
  padding-left: 0.5em;

  font: 700 22px ${LITERACY_FONTS.serif};
  letter-spacing: 0.5em;
`;

const InfoRow = styled.div`
  border: 1.5px solid ${LITERACY_COLORS.ink};

  display: grid;

  font: 700 17px ${LITERACY_FONTS.head};
  text-align: center;

  grid-template-columns: 1fr 1fr;
`;

const InfoCell = styled.span`
  padding: 12px;

  & + & {
    border-left: 1.5px solid ${LITERACY_COLORS.ink};
  }
`;

const InfoNumber = styled.b`
  margin-right: 4px;
  font: 400 36px/1 ${LITERACY_FONTS.display};
`;

// 안내 표의 두 칸 아래로 이어지는 한 줄
const ParticipantRow = styled.div`
  border-top: 1.5px solid ${LITERACY_COLORS.ink};

  display: grid;

  grid-column: 1 / -1;
  grid-template-columns: 128px 1fr;
`;

const ParticipantLabel = styled.span`
  padding: 12px 0;
  border-right: 1px solid ${LITERACY_COLORS.ink};

  display: flex;
  align-items: center;
  justify-content: center;

  background: ${LITERACY_COLORS.paperLabel};
  font: 800 15px ${LITERACY_FONTS.head};
  letter-spacing: 0.08em;
`;

const ParticipantValue = styled.span`
  padding: 8px 20px;

  display: flex;
  gap: 4px;
  align-items: baseline;
`;

const ParticipantNumber = styled.b`
  color: ${LITERACY_COLORS.stamp};
  font: 400 32px/1 ${LITERACY_FONTS.display};
`;

// 도장은 칸 높이를 바꾸지 않도록 폭만 차지하고, 숫자 줄 가운데에 겹쳐 찍는다.
const StampSlot = styled.span`
  position: relative;
  width: 48px;
  margin-left: 4px;

  align-self: center;
`;

// 다 센 순간 나타나며 찍힌다. 동작 감소 설정이면 페이지 공통 규칙이 움직임을 없앤다.
const Stamp = styled.span`
  position: absolute;
  top: 50%;
  left: 0;
  width: 48px;
  height: 48px;
  margin-top: calc(48px / -2);
  border: 3px solid ${LITERACY_COLORS.stamp};
  border-radius: 50%;

  display: grid;

  color: ${LITERACY_COLORS.stamp};
  font: 800 12px/1 ${LITERACY_FONTS.serif};

  animation: ${STAMP_PRESS} 0.22s cubic-bezier(0.3, 1.6, 0.5, 1) both;

  place-items: center;
  transform: rotate(-14deg);
`;

const StartButton = styled.button`
  padding: 16px;
  border: 0;

  background: ${LITERACY_COLORS.ink};
  color: ${({ theme }) => theme.colors.white};
  font: 700 18px ${LITERACY_FONTS.head};
  letter-spacing: 0.08em;

  cursor: pointer;

  &:disabled {
    cursor: progress;
    opacity: 0.7;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 2px;
  }
`;

const StartTime = styled.em`
  margin-left: 8px;

  color: ${LITERACY_COLORS.gold};
  font: 400 18px ${LITERACY_FONTS.display};
  font-style: normal;
`;
