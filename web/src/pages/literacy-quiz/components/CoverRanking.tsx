import styled from '@emotion/styled';
import {
  COVER_RANKING_PAGE_COUNT,
  RANKING_PAGE_SIZE,
} from '../constants/result';
import { LITERACY_COLORS, LITERACY_FONTS } from '../constants/style';
import { useSwipePages } from '../hooks/useSwipePages';
import { formatClock } from '../utils/formatTime';
import type {
  GetLiteracyQuizRankingResponse,
  LiteracyQuizRankingEntry,
} from '@/apis/literacyQuiz/literacyQuiz.api';
import MedalBronzeIcon from '#/assets/svg/medal-bronze.svg';
import MedalGoldIcon from '#/assets/svg/medal-gold.svg';
import MedalSilverIcon from '#/assets/svg/medal-silver.svg';

interface CoverRankingProps {
  ranking: GetLiteracyQuizRankingResponse | undefined;
}

const MEDALS = [MedalGoldIcon, MedalSilverIcon, MedalBronzeIcon];

const getPageLabel = (page: number) => {
  const first = page * RANKING_PAGE_SIZE + 1;
  return `${first}~${first + RANKING_PAGE_SIZE - 1}위`;
};

// 시작 화면 시험지 안 순위표. 10위까지 5명씩 옆으로 넘겨 본다.
const CoverRanking = ({ ranking }: CoverRankingProps) => {
  const { swipeRef, page, moveTo } = useSwipePages();
  const entries = ranking?.top ?? [];

  return (
    <Container isHidden={!ranking}>
      <Table>
        <TableHeader>
          <TableTitle>현재 순위</TableTitle>
          <Pager>
            <PagerButton
              type="button"
              aria-label="이전 순위"
              disabled={page === 0}
              onClick={() => moveTo(page - 1)}
            >
              <PagerIcon viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M15 5l-7 7 7 7"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </PagerIcon>
            </PagerButton>
            <PagerLabel aria-live="polite">{getPageLabel(page)}</PagerLabel>
            <PagerButton
              type="button"
              aria-label="다음 순위"
              disabled={page >= COVER_RANKING_PAGE_COUNT - 1}
              onClick={() => moveTo(page + 1)}
            >
              <PagerIcon viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M9 5l7 7-7 7"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </PagerIcon>
            </PagerButton>
          </Pager>
        </TableHeader>
        <ColumnHeader aria-hidden="true">
          <span>순위</span>
          <span>닉네임</span>
          <span>맞힌 개수</span>
          <span>풀이 시간</span>
        </ColumnHeader>
        <Swipe ref={swipeRef}>
          {Array.from({ length: COVER_RANKING_PAGE_COUNT }, (_, pageIndex) => (
            <Rows key={pageIndex}>
              {Array.from({ length: RANKING_PAGE_SIZE }, (_, rowIndex) => {
                const rank = pageIndex * RANKING_PAGE_SIZE + rowIndex + 1;
                return (
                  <CoverRankingRow
                    key={rank}
                    rank={rank}
                    entry={entries.find((entry) => entry.rank === rank)}
                  />
                );
              })}
            </Rows>
          ))}
        </Swipe>
      </Table>
      <Dots>
        {Array.from({ length: COVER_RANKING_PAGE_COUNT }, (_, dotIndex) => (
          <DotButton
            key={dotIndex}
            type="button"
            aria-label={`${getPageLabel(dotIndex)} 보기`}
            aria-current={dotIndex === page}
            onClick={() => moveTo(dotIndex)}
          >
            <Dot isOn={dotIndex === page} />
          </DotButton>
        ))}
      </Dots>
    </Container>
  );
};

export default CoverRanking;

interface CoverRankingRowProps {
  rank: number;
  entry: LiteracyQuizRankingEntry | undefined;
}

// 아직 아무도 없는 순위는 '아직 비어 있어요'로 흐리게 채운다.
const CoverRankingRow = ({ rank, entry }: CoverRankingRowProps) => {
  const Medal = MEDALS[rank - 1];
  const rankCell = Medal ? (
    <MedalBox role="img" aria-label={`${rank}위`}>
      <Medal aria-hidden="true" />
    </MedalBox>
  ) : (
    <RankNumber isEmpty={!entry}>{rank}</RankNumber>
  );

  if (!entry) {
    return (
      <Row isEmpty aria-label={`${rank}위 빈 자리`}>
        {rankCell}
        <Name isEmpty>아직 비어 있어요</Name>
        <Cell>?개</Cell>
        <Cell>?:??</Cell>
      </Row>
    );
  }

  return (
    <Row isEmpty={false}>
      {rankCell}
      <Name isEmpty={false}>{entry.nickname ?? '익명'}</Name>
      <Count>{entry.correctCount}개</Count>
      <Time>{formatClock(entry.elapsedSeconds)}</Time>
    </Row>
  );
};

const COLUMNS = '9.7cqw minmax(0, 1fr) 16.4cqw 16.4cqw';

const Container = styled.div<{ isHidden: boolean }>`
  visibility: ${({ isHidden }) => (isHidden ? 'hidden' : 'visible')};

  display: grid;
  gap: 1.4cqw;

  font-family: ${LITERACY_FONTS.head};
`;

const Table = styled.div`
  border: 1.5px solid ${LITERACY_COLORS.ink};
`;

const TableHeader = styled.div`
  padding: 1.3cqw 1.5cqw 1.3cqw 3cqw;
  border-bottom: 1.5px solid ${LITERACY_COLORS.ink};

  display: flex;
  align-items: center;
  justify-content: space-between;

  background: ${LITERACY_COLORS.paperLabel};
`;

const TableTitle = styled.h2`
  margin: 0;

  font: 800 3.2cqw ${LITERACY_FONTS.head};
  letter-spacing: 0.04em;
`;

const Pager = styled.div`
  display: flex;
  gap: 1cqw;
  align-items: center;
`;

const PagerButton = styled.button`
  width: 7.2cqw;
  height: 7.2cqw;
  padding: 0;
  border: 1px solid ${LITERACY_COLORS.paperLine};

  display: grid;

  background: ${LITERACY_COLORS.paper};
  color: ${LITERACY_COLORS.ink};

  cursor: pointer;
  place-items: center;

  &:disabled {
    color: ${LITERACY_COLORS.rowEmptyNumber};
    cursor: default;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 1px;
  }
`;

const PagerIcon = styled.svg`
  width: 3.6cqw;
  height: 3.6cqw;
`;

const PagerLabel = styled.span`
  min-width: 11.8cqw;

  font: 800 3cqw ${LITERACY_FONTS.head};
  text-align: center;

  font-variant-numeric: tabular-nums;
`;

const ColumnHeader = styled.div`
  border-bottom: 1px solid ${LITERACY_COLORS.ink};

  display: grid;
  align-items: center;

  color: ${LITERACY_COLORS.subDeep};
  font: 700 2.8cqw ${LITERACY_FONTS.head};
  text-align: center;

  grid-template-columns: ${COLUMNS};

  & > span {
    padding: 1.3cqw 0;
  }

  & > span:nth-of-type(2) {
    padding: 1.3cqw 1cqw;
    text-align: left;
  }

  & > span:nth-of-type(n + 3) {
    border-left: 1px solid ${LITERACY_COLORS.paperLine};
  }
`;

const Swipe = styled.div`
  display: grid;

  grid-auto-columns: 100%;
  grid-auto-flow: column;
  overflow-x: auto;

  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const Rows = styled.ol`
  margin: 0;
  padding: 0;

  list-style: none;
  scroll-snap-align: start;
`;

const Row = styled.li<{ isEmpty: boolean }>`
  height: 9.7cqw;

  display: grid;
  align-items: center;

  background: ${({ isEmpty }) =>
    isEmpty ? LITERACY_COLORS.rowEmpty : 'transparent'};
  color: ${({ isEmpty }) =>
    isEmpty ? LITERACY_COLORS.rowEmptyText : LITERACY_COLORS.ink};
  font: 600 max(12px, 3.3cqw) ${LITERACY_FONTS.head};

  grid-template-columns: ${COLUMNS};

  & + & {
    border-top: 1px solid ${LITERACY_COLORS.paperLine};
  }
`;

const MedalBox = styled.span`
  width: 5.9cqw;
  height: 5.9cqw;

  display: inline-flex;
  justify-self: center;
`;

const RankNumber = styled.span<{ isEmpty: boolean }>`
  color: ${({ isEmpty }) =>
    isEmpty ? LITERACY_COLORS.rowEmptyNumber : LITERACY_COLORS.ink};
  font: 400 3.8cqw ${LITERACY_FONTS.display};
  text-align: center;
`;

const Name = styled.span<{ isEmpty: boolean }>`
  padding: 0 1cqw;
  overflow: hidden;

  font-weight: ${({ isEmpty }) => (isEmpty ? 600 : 800)};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const Cell = styled.span`
  height: 100%;
  border-left: 1px solid ${LITERACY_COLORS.paperLine};

  display: flex;
  align-items: center;
  justify-content: center;
`;

const Count = styled(Cell)`
  font-weight: 700;
`;

const Time = styled(Cell)`
  color: ${LITERACY_COLORS.subDeep};

  font-variant-numeric: tabular-nums;
`;

const Dots = styled.div`
  display: flex;
  justify-content: center;
`;

const DotButton = styled.button`
  width: 5.6cqw;
  height: 5.6cqw;
  padding: 0;
  border: 0;

  display: grid;

  background: transparent;

  cursor: pointer;
  place-items: center;
`;

const Dot = styled.i<{ isOn: boolean }>`
  width: ${({ isOn }) => (isOn ? '4.1cqw' : '1.5cqw')};
  height: 1.5cqw;
  border-radius: 1cqw;

  background: ${({ isOn }) =>
    isOn ? LITERACY_COLORS.ink : LITERACY_COLORS.dotOff};

  transition: width 0.2s;
`;
