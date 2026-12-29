import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { getPodiumNickname } from '../../utils/podiumNickname';
import RankerBomi from '../RankerBomi';
import type { ReadingKingRank } from '../../types/readingKing';
import type { NicknameLength } from '../../utils/podiumNickname';
import type { AppTheme } from '@bombom/shared/theme';

type FontToken = keyof AppTheme['fonts'];

interface PodiumPlace {
  // 시상대에서 놓이는 칸. 1등이 가운데다.
  column: number;
  bomiHeight: number;
  booksWidth: number;
  booksHeight: number;
  // 책 그림 아래에서 책갈피 가운데까지의 높이
  ribbonCenter: number;
  rankFont: FontToken;
}

interface RankColor {
  rankText: string;
  valueBackground: string;
}

const THIRD_PLACE: PodiumPlace = {
  column: 3,
  bomiHeight: 152,
  booksWidth: 144,
  booksHeight: 60,
  ribbonCenter: 32,
  rankFont: 't8Bold',
};

// 봄이 크기와 책 높이는 선 자리(position)를 따른다. 1위 자리가 가장 크고 높다.
const PODIUM_PLACES: Record<number, PodiumPlace> = {
  1: {
    column: 2,
    bomiHeight: 204,
    booksWidth: 168,
    booksHeight: 92,
    ribbonCenter: 48,
    rankFont: 't11Bold',
  },
  2: {
    column: 1,
    bomiHeight: 168,
    booksWidth: 152,
    booksHeight: 76,
    ribbonCenter: 40,
    rankFont: 't10Bold',
  },
  3: THIRD_PLACE,
};

// 책갈피 색은 순위(rank)를 따른다. 공동 순위면 같은 색이 두 번 나와 자리마다 그림이 여러 장이다.
const BOOKS_IMAGES: Record<number, Record<number, string>> = {
  1: { 1: '/assets/avif/podium-first-gold.avif' },
  2: {
    1: '/assets/avif/podium-second-gold.avif',
    2: '/assets/avif/podium-second-silver.avif',
  },
  3: {
    1: '/assets/avif/podium-third-gold.avif',
    2: '/assets/avif/podium-third-silver.avif',
    3: '/assets/avif/podium-third-bronze.avif',
  },
};

const GOLD_COLOR: RankColor = {
  rankText: '#4a3200',
  valueBackground: '#ffe29a',
};

const RANK_COLORS: Record<number, RankColor> = {
  1: GOLD_COLOR,
  2: { rankText: '#2e3338', valueBackground: '#d6dfe8' },
  3: { rankText: '#43230d', valueBackground: '#f8d5bf' },
};

const NICKNAME_FONTS: Record<
  'center' | 'side',
  Record<NicknameLength, FontToken>
> = {
  center: { short: 't9Bold', medium: 't8Bold', long: 't7Bold' },
  side: { short: 't8Bold', medium: 't7Bold', long: 't6Bold' },
};

interface PodiumCardProps {
  item: ReadingKingRank;
  // 시상대에 선 차례. 공동 순위가 있으면 rank와 다를 수 있다.
  position: number;
  nicknameLength: NicknameLength;
  onBomiClick: () => void;
}

const PodiumCard = ({
  item,
  position,
  nicknameLength,
  onBomiClick,
}: PodiumCardProps) => {
  const { t } = useTranslation();
  const { rank, nickname, podiumText, bomi } = item;
  const isCenter = position === 1;
  const {
    column,
    bomiHeight,
    booksWidth,
    booksHeight,
    ribbonCenter,
    rankFont,
  } = PODIUM_PLACES[position] ?? THIRD_PLACE;
  const { rankText, valueBackground } = RANK_COLORS[rank] ?? GOLD_COLOR;

  return (
    <Container column={column} isCenter={isCenter}>
      <Stage>
        <BomiButton
          type="button"
          aria-label={t('ranking.bomi.view', { nickname })}
          height={bomiHeight}
          onClick={onBomiClick}
        >
          <RankerBomi bomi={bomi} size={bomiHeight} />
        </BomiButton>
        <Books>
          <BooksImage
            src={BOOKS_IMAGES[position]?.[rank]}
            alt=""
            width={booksWidth}
            height={booksHeight}
          />
          {/* 색만으로 순위를 구분하지 않도록 숫자를 함께 쓴다 */}
          <Rank
            ribbonCenter={ribbonCenter}
            rankFont={rankFont}
            textColor={rankText}
          >
            <RankNumber aria-hidden>{rank}</RankNumber>
            <VisuallyHidden>
              {t('ranking.readingKing.rank', { rank })}
            </VisuallyHidden>
          </Rank>
        </Books>
      </Stage>
      <NicknameWrapper>
        <Nickname
          nicknameFont={
            NICKNAME_FONTS[isCenter ? 'center' : 'side'][nicknameLength]
          }
        >
          {getPodiumNickname(nickname)}
        </Nickname>
      </NicknameWrapper>
      <ValueText valueBackground={valueBackground}>{podiumText}</ValueText>
    </Container>
  );
};

export default PodiumCard;

// 화면이 좁아 봄이 머리가 옆 사람과 닿으면 1위가 앞에 보인다
const Container = styled.li<{ column: number; isCenter: boolean }>`
  position: relative;
  z-index: ${({ isCenter, theme }) =>
    isCenter ? theme.zIndex.content : theme.zIndex.base};
  min-width: 0;

  display: flex;
  flex-direction: column;
  align-items: center;

  grid-column: ${({ column }) => column};
  grid-row: 1;
`;

// 세 사람의 책이 같은 바닥에 놓이도록 높이를 1위에 맞춰 고정하고 아래로 붙인다.
// 카탈로그를 받기 전에도 시상대 높이가 바뀌지 않는다.
const Stage = styled.div`
  height: 280px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
`;

// 봄이의 발끝이 이미지 맨 아래라, 책 윗면에 서도록 책 그림 위로 겹친다
const BomiButton = styled.button<{ height: number }>`
  position: relative;
  z-index: ${({ theme }) => theme.zIndex.content};
  height: ${({ height }) => height}px;
  margin-bottom: -16px;

  display: flex;
  flex-shrink: 0;
  align-items: flex-end;
  justify-content: center;
`;

const Books = styled.div`
  position: relative;
  flex-shrink: 0;
`;

const BooksImage = styled.img`
  display: block;
`;

const Rank = styled.span<{
  ribbonCenter: number;
  rankFont: FontToken;
  textColor: string;
}>`
  position: absolute;
  right: 0;
  bottom: ${({ ribbonCenter }) => ribbonCenter}px;
  left: 0;

  color: ${({ textColor }) => textColor};
  font: ${({ rankFont, theme }) => theme.fonts[rankFont]};
  text-align: center;

  transform: translateY(50%);
`;

const VisuallyHidden = styled.span`
  overflow: hidden;
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;

  white-space: nowrap;

  clip-path: inset(50%);
`;

const RankNumber = styled.span``;

// 글자 크기가 달라도 세 이름의 아랫줄과 읽은 수가 나란하도록 높이를 맞춘다.
// 책 그림 아래쪽 여백(그림자 자리)으로 조금 올린다.
const NicknameWrapper = styled.div`
  position: relative;
  width: 100%;
  min-height: 2rem;
  margin-top: -8px;

  display: flex;
  align-items: flex-end;
  justify-content: center;
`;

// Jua는 굵기가 하나뿐이라, 글꼴을 받기 전에만 굵은 나눔고딕으로 보인다
const Nickname = styled.p<{ nicknameFont: FontToken }>`
  overflow: hidden;
  max-width: 100%;

  color: ${({ theme }) => theme.colors.podiumText};
  font: ${({ nicknameFont, theme }) => theme.fonts[nicknameFont]};
  font-family: Jua, 'Nanum Gothic', sans-serif;
  white-space: nowrap;

  font-synthesis: none;
  text-overflow: ellipsis;
`;

const ValueText = styled.p<{ valueBackground: string }>`
  overflow: hidden;
  max-width: 100%;
  margin-top: 4px;
  padding: 2px 8px;
  border-radius: 12px;

  background: ${({ valueBackground }) => valueBackground};
  color: ${({ theme }) => theme.colors.podiumText};
  font: ${({ theme }) => theme.fonts.t5Bold};
  white-space: nowrap;

  text-overflow: ellipsis;
`;
