import styled from '@emotion/styled';
import ChallengeCard from './ChallengeCard';
import CountUpNumber from './CountUpNumber';
import CoverRanking from './CoverRanking';
import StopwatchIcon from './StopwatchIcon';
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

interface QuizCoverProps {
  summary: GetLiteracyQuizSummaryResponse | undefined;
  ranking: GetLiteracyQuizRankingResponse | undefined;
  challenge: GetLiteracyQuizChallengeResponse | undefined;
  isStarting: boolean;
  onStart: () => void;
}

const QuizCover = ({
  summary,
  ranking,
  challenge,
  isStarting,
  onStart,
}: QuizCoverProps) => {
  const challengerCount = getChallengerCount(summary);
  const { value: countedValue, isDone: isCounted } = useCountUp({
    target: challengerCount,
  });

  return (
    <Container>
      <PaperWrapper>
        <Paper>
          <BrandRow>
            <Brand>
              <BrandLogo src={logo} alt="" />
              봄봄
            </Brand>
            <Edition>제1회</Edition>
          </BrandRow>
          {challenge && (
            <ChallengeCard
              nickname={challenge.nickname}
              correctCount={challenge.correctCount}
              elapsedSeconds={challenge.elapsedSeconds}
            />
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
          {!challenge && <CoverRanking ranking={ranking} />}
        </Paper>
      </PaperWrapper>
      <Bottom>
        <StartButton type="button" onClick={onStart} disabled={isStarting}>
          {challenge ? '도전 받고 시작하기' : '시험 시작하기'}
          <StopwatchIcon />
          <StartTime>5:00</StartTime>
        </StartButton>
        <Hint>시작하면 바로 5분 타이머가 돌아가요</Hint>
      </Bottom>
    </Container>
  );
};

export default QuizCover;

const Container = styled.div`
  position: absolute;

  display: flex;
  flex-direction: column;

  background: ${LITERACY_COLORS.desk};
  color: ${LITERACY_COLORS.ink};
  font-family: ${LITERACY_FONTS.serif};

  inset: 0;
`;

const PaperWrapper = styled.div`
  padding: calc(5cqw + ${({ theme }) => theme.safeArea.top}) 3.4cqw 32cqw;

  display: flex;
  flex: 1;
  flex-direction: column;

  overflow-y: auto;
`;

// 시험지가 화면보다 길면 위가 잘리지 않도록 가운데 정렬을 margin으로 한다.
const Paper = styled.div`
  margin: auto 0;
  padding: 5.6cqw 5cqw 4.6cqw;
  box-shadow: 0 1px 3px rgb(0 0 0 / 12%);

  display: grid;
  gap: 4.6cqw;

  background: ${LITERACY_COLORS.paper};
`;

const BrandRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  font: 700 3cqw ${LITERACY_FONTS.head};
`;

const Brand = styled.span`
  display: flex;
  gap: 1.4cqw;
  align-items: center;
`;

const BrandLogo = styled.img`
  width: 5cqw;
  height: 5cqw;
  border-radius: 1.4cqw;
`;

const Edition = styled.em`
  padding: 0.6cqw 2cqw;
  border: 1.5px solid ${LITERACY_COLORS.ink};

  font-style: normal;
  font-size: 2.8cqw;
`;

const TitleBlock = styled.div`
  padding: 3.6cqw 0 4.4cqw;
  border-top: 3px double ${LITERACY_COLORS.ink};
  border-bottom: 3px double ${LITERACY_COLORS.ink};

  display: grid;
  gap: 2.4cqw;
  justify-items: center;

  text-align: center;
`;

const TitleCaption = styled.small`
  font: 700 3.2cqw ${LITERACY_FONTS.head};
  letter-spacing: 0.06em;
`;

const Title = styled.b`
  padding: 1.4cqw 3cqw 2cqw 6.2cqw;
  border: 2.5px solid ${LITERACY_COLORS.ink};

  font: 700 10cqw/1.1 ${LITERACY_FONTS.head};
  letter-spacing: 0.32em;
`;

const Subject = styled.span`
  padding-left: 0.5em;

  font: 700 4.6cqw ${LITERACY_FONTS.serif};
  letter-spacing: 0.5em;
`;

const InfoRow = styled.div`
  border: 1.5px solid ${LITERACY_COLORS.ink};

  display: grid;

  font: 700 3.6cqw ${LITERACY_FONTS.head};
  text-align: center;

  grid-template-columns: 1fr 1fr;
`;

const InfoCell = styled.span`
  padding: 2.3cqw;

  display: flex;
  gap: 1cqw;
  align-items: baseline;
  justify-content: center;

  & + & {
    border-left: 1.5px solid ${LITERACY_COLORS.ink};
  }
`;

const InfoNumber = styled.b`
  font: 400 8cqw/1 ${LITERACY_FONTS.display};
`;

// 안내 표의 두 칸 아래로 이어지는 한 줄
const ParticipantRow = styled.div`
  border-top: 1.5px solid ${LITERACY_COLORS.ink};

  display: grid;

  grid-column: 1 / -1;
  grid-template-columns: 21cqw 1fr;
`;

const ParticipantLabel = styled.span`
  padding: 2cqw 0;
  border-right: 1px solid ${LITERACY_COLORS.ink};

  display: flex;
  align-items: center;
  justify-content: center;

  background: ${LITERACY_COLORS.paperLabel};
  font: 800 3.2cqw ${LITERACY_FONTS.head};
  letter-spacing: 0.06em;
`;

const ParticipantValue = styled.span`
  padding: 1.6cqw 4cqw;

  display: flex;
  gap: 1cqw;
  align-items: baseline;
`;

const ParticipantNumber = styled.b`
  color: ${LITERACY_COLORS.stamp};
  font: 400 6.4cqw/1 ${LITERACY_FONTS.display};
`;

// 도장은 칸 높이를 바꾸지 않도록 폭만 차지하고, 숫자 줄 가운데에 겹쳐 찍는다.
const StampSlot = styled.span`
  position: relative;
  width: 10cqw;
  margin-left: 1cqw;

  align-self: center;
`;

// 다 센 순간 나타나며 찍힌다. 동작 감소 설정이면 페이지 공통 규칙이 움직임을 없앤다.
const Stamp = styled.span`
  position: absolute;
  top: 50%;
  left: 0;
  width: 10cqw;
  height: 10cqw;
  margin-top: calc(10cqw / -2);
  border: 0.6cqw solid ${LITERACY_COLORS.stamp};
  border-radius: 50%;

  display: grid;

  color: ${LITERACY_COLORS.stamp};
  font: 800 2.5cqw/1 ${LITERACY_FONTS.serif};

  animation: ${STAMP_PRESS} 0.22s cubic-bezier(0.3, 1.6, 0.5, 1) both;

  place-items: center;
  transform: rotate(-14deg);
`;

const Bottom = styled.div`
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  padding: 3cqw 4.5cqw calc(4.6cqw + ${({ theme }) => theme.safeArea.bottom});
  border-top: 2px solid ${LITERACY_COLORS.ink};

  display: grid;
  gap: 1.6cqw;

  background: ${LITERACY_COLORS.paper};
  font-family: ${LITERACY_FONTS.head};
`;

const StartButton = styled.button`
  padding: 4cqw;
  border: 0;

  display: flex;
  gap: 2cqw;
  align-items: center;
  justify-content: center;

  background: ${LITERACY_COLORS.ink};
  color: ${({ theme }) => theme.colors.white};
  font: 700 max(15px, 4.2cqw) ${LITERACY_FONTS.head};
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
  color: ${LITERACY_COLORS.gold};
  font: 400 4.2cqw ${LITERACY_FONTS.display};
  font-style: normal;
  letter-spacing: 0;
`;

const Hint = styled.small`
  color: ${LITERACY_COLORS.sub};
  font: 600 2.9cqw ${LITERACY_FONTS.head};
  text-align: center;
`;
