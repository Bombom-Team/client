import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { Download } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ChallengeCard, challengeCopy } from './ChallengeCard';
import {
  Big,
  Categories,
  Cumulative,
  Line,
  Monthly,
  monthLabel,
} from './ReadingCharts';
import { metrics, saveCard } from '../utils/postcard';
import { verifyRecapMember } from '@/apis/recap/verifyRecapMember';
import { campaign, LAST_STEP } from '@/constants/recapCampaign';
import {
  communityReadingVolume,
  readingEncouragement,
  readingVolume,
  volumeBasis,
} from '@/utils/readingVolume';
import { recapFontSize } from '@/utils/recapFontSize';
import { stamp } from '@/utils/recapStamp';
import type { Period, Recap } from '@/apis/recap/recap.api';
import type { ReactNode } from 'react';

interface Props {
  data: Recap;
  period: Period;
  nickname: string;
  memberId: number;
  isChecking: boolean;
  step: number;
  go: (step: number) => void;
}
interface Page {
  label: string;
  title: ReactNode;
  description: ReactNode;
  content: ReactNode;
  action?: ReactNode;
}

const RecapBook = ({
  data,
  period,
  nickname,
  memberId,
  isChecking,
  step,
  go,
}: Props) => {
  const { reading, bookmarks, highlights, challenge } = data;
  const { articleCount, newsletterCount, monthly, topNewsletters, categories } =
    reading;
  const annual =
    period.startDate === campaign.period.startDate &&
    period.endDate === campaign.period.endDate;
  const year = Number(period.endDate.slice(0, 4));
  const dates = `${period.startDate} — ${period.endDate}`;
  const name = nickname ? `${nickname}님` : '';
  const summarySubject = name ? `${name}의 기록을` : '기록을';
  const favorite = topNewsletters[0]?.name;
  const peak = Math.max(...monthly.map((m) => m.readCount));
  const months = monthly
    .filter((m) => m.readCount === peak)
    .map((m) => monthLabel(m.yearMonth, monthly));
  const average = Math.round(articleCount / monthly.length);
  const volume = readingVolume(articleCount);
  const communityBooks = communityReadingVolume(period);
  const [message, encouragement] = readingEncouragement(articleCount);
  const values = metrics(data);
  const [challengeTitle, challengeDesc] = challengeCopy(challenge);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'failed'>(
    'idle',
  );
  const touch = useRef({ x: 0, y: 0 });
  const pages: Page[] = [
    {
      label: annual ? `${year} 봄봄 리캡` : '봄봄 리캡',
      title: (
        <>
          {name && (
            <TitleLine>
              <FittedName length={nickname.length + 2}>{name},</FittedName>
            </TitleLine>
          )}
          {year}년 리캡이
          <br />
          <em>도착했어요</em>
        </>
      ),
      description: dates,
      content: <img alt="" src={stamp(period.endDate)} />,
    },
    {
      label: '읽은 뉴스레터',
      title: (
        <>
          책으로 치면
          <br />
          <em>약 {volume.amount}권</em> 분량이에요
        </>
      ),
      description: (
        <>
          {communityBooks && (
            <CommunityNote>
              <strong>{message}</strong>
              <br />
              {encouragement}
              <span>
                우리가 함께 읽은 뉴스레터는
                <br />책 <strong>약 {communityBooks}권</strong> 분량이에요.
              </span>
            </CommunityNote>
          )}
          <small>{volumeBasis}</small>
        </>
      ),
      content: <Cumulative {...reading} characters={volume.characters} />,
    },
    {
      label: '뉴스레터 종류',
      title: (
        <>
          {newsletterCount}가지 뉴스레터를 <DesktopBreak />
          읽었어요
        </>
      ),
      description: '한 편이라도 읽은 뉴스레터를 모두 세었어요.',
      content: (
        <Ticket>
          <span>BOMBOM POST</span>
          <Big>
            {newsletterCount}
            <span>가지</span>
          </Big>
          <small>{dates}</small>
        </Ticket>
      ),
    },
    {
      label: '자주 읽은 뉴스레터',
      title:
        favorite && favorite !== '뉴스레터' && favorite.length <= 12 ? (
          <>
            {favorite}의 뉴스레터를
            <br />
            가장 많이 읽었어요
          </>
        ) : (
          '가장 많이 읽은 뉴스레터예요'
        ),
      description: '읽은 편수가 많은 순서대로 모았어요.',
      content: topNewsletters.map((n, i) => (
        <Line key={n.newsletterId}>
          <em>0{i + 1}</em>
          <img
            alt=""
            width={42}
            height={42}
            src={n.imageUrl || '/assets/avif/logo.avif'}
            onError={(e) => {
              if (!e.currentTarget.src.endsWith('/logo.avif'))
                e.currentTarget.src = '/assets/avif/logo.avif';
            }}
          />
          {n.name}
          <b>{n.readCount}편</b>
        </Line>
      )),
    },
    {
      label: '관심 분야',
      title: categories[0]?.categoryId
        ? `${categories[0].name} 분야의 뉴스레터를 자주 읽었어요`
        : '읽은 뉴스레터를 분야별로 모았어요',
      description: '읽은 뉴스레터를 분야별 비율로 살펴보세요.',
      content: <Categories {...reading} />,
    },
    {
      label: '월별 기록',
      title:
        months.length === 1 ? (
          <>
            {months[0]}에 뉴스레터를
            <br />
            가장 많이 읽었어요
          </>
        ) : (
          `한 달에 뉴스레터를 최대 ${peak}편 읽었어요`
        ),
      description: `월평균 ${average}편을 읽었어요. ${months.length > 1 ? '최다 기록은 ' + months.join(', ') + '이에요.' : ''}`,
      content: <Monthly {...reading} />,
    },
    {
      label: '북마크한 뉴스레터',
      title: bookmarks.count ? (
        `다시 읽고 싶은 뉴스레터를 ${bookmarks.count}편 담았어요`
      ) : (
        <>
          기억하고 싶은
          <br />
          뉴스레터가 있다면
        </>
      ),
      description: bookmarks.count ? (
        '최근에 북마크한 뉴스레터를 눌러 다시 읽어 보세요.'
      ) : (
        <>
          뉴스레터에서 북마크를 누르면
          <br />
          보관함에서 다시 찾을 수 있어요.
        </>
      ),
      content: bookmarks.articles.length ? (
        bookmarks.articles.map((a) => (
          <ArticleLink
            key={a.articleId}
            to="/articles/$articleId"
            params={{ articleId: String(a.articleId) }}
          >
            <i />
            <BookmarkTitle title={a.title}>{a.title}</BookmarkTitle>
          </ArticleLink>
        ))
      ) : (
        <Ticket>아직 북마크한 뉴스레터가 없어요.</Ticket>
      ),
    },
    {
      label: '하이라이트',
      title: highlights.length ? (
        <>
          마음에 남은 문장을
          <br />
          다시 꺼냈어요
        </>
      ) : (
        '오래 간직하고 싶은 문장이 있다면'
      ),
      description: highlights.length
        ? '문장을 누르면 원문을 읽을 수 있어요.'
        : '문장을 선택해 하이라이트를 남겨 보세요.',
      content: highlights.length ? (
        highlights.map((h) => (
          <ArticleLink
            key={h.articleId}
            to="/articles/$articleId"
            params={{ articleId: String(h.articleId) }}
          >
            <div>
              <blockquote>“{h.text}”</blockquote>
              <HighlightSource>
                <span title={h.title}>{h.title}</span>
                <time dateTime={h.highlightedOn}>{h.highlightedOn}</time>
              </HighlightSource>
            </div>
          </ArticleLink>
        ))
      ) : (
        <Ticket>아직 하이라이트가 없어요.</Ticket>
      ),
    },
    {
      label: '챌린지',
      title: challengeTitle,
      description: challengeDesc,
      content: <ChallengeCard challenge={challenge} />,
    },
    {
      label: '나의 읽기 엽서',
      title: (
        <>
          <TitleLine>
            {nickname.length > 5 ? (
              <>
                <FittedName length={nickname.length + 2}>
                  {nickname}님의
                </FittedName>
                읽기 기록을
              </>
            ) : (
              <FittedName length={summarySubject.length}>
                {summarySubject}
              </FittedName>
            )}
          </TitleLine>
          한 장에 담았어요
        </>
      ),
      description:
        '이름과 북마크, 하이라이트를 뺀 엽서를 이미지로 저장해 보세요.',
      content: (
        <>
          <Grid>
            {values.map(({ label, value }) => (
              <div key={label}>
                <small>{label}</small>
                <strong>{value}</strong>
              </div>
            ))}
          </Grid>
          <small>{dates}</small>
        </>
      ),
      action: (
        <>
          <Button
            disabled={saveState === 'saving'}
            onClick={(event) => {
              if (saveState === 'saving') return;
              if (event.detail > 1 && saveState === 'idle') return;
              setSaveState('saving');
              void verifyRecapMember(memberId)
                .then(() => saveCard(values, period))
                .then(() => setSaveState('idle'))
                .catch(() => setSaveState('failed'));
            }}
          >
            <Download size={16} aria-hidden /> 이미지 저장
          </Button>
          {saveState === 'failed' && (
            <p role="alert">저장하지 못했어요. 다시 시도해 주세요.</p>
          )}
        </>
      ),
    },
    {
      label: '봄봄에서 보낸 편지',
      title: (
        <>
          {annual ? `${year + 1}년에도` : '다음에도'}
          <br />
          <em>함께 읽어요</em>
        </>
      ),
      description: '봄봄과 함께 읽어 주셔서 고맙습니다.',
      content: <img alt="" src={stamp(period.endDate, annual)} />,
    },
  ];
  const page = pages[step - 1] ?? pages[0];
  useEffect(() => {
    if (isChecking) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight' && step < LAST_STEP) go(step + 1);
      if (e.key === 'ArrowLeft' && step > 1) go(step - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, isChecking, step]);
  if (!page) return null;
  return (
    <Container
      inert={isChecking}
      onTouchStart={(e) => {
        const point = e.touches[0];
        if (point) touch.current = { x: point.clientX, y: point.clientY };
      }}
      onTouchEnd={(e) => {
        const point = e.changedTouches[0];
        if (!point) return;
        const dx = point.clientX - touch.current.x;
        if (
          Math.abs(dx) < 60 ||
          Math.abs(dx) < Math.abs(point.clientY - touch.current.y)
        )
          return;
        const next = step - Math.sign(dx);
        if (next >= 1 && next <= LAST_STEP) go(next);
      }}
    >
      <header>
        <img src="/assets/avif/logo.avif" width="32" alt="" />
        <img src="/assets/avif/bombom-text-logo.avif" width="58" alt="봄봄" />
        <small>YEAR IN REVIEW</small>
        <Link to="/today">닫기 ×</Link>
      </header>
      <nav aria-label="리캡 순서">
        {pages.map(({ label }, i) => (
          <button
            key={label}
            aria-label={label}
            aria-current={step === i + 1 ? 'step' : undefined}
            onClick={() => go(i + 1)}
          />
        ))}
      </nav>
      <section>
        <div aria-live="polite">
          <b>✉ {page.label}</b>
          <h1>{page.title}</h1>
          <p>{page.description}</p>
        </div>
        {step === 1 || step === LAST_STEP ? (
          <Art>{page.content}</Art>
        ) : (
          <PaperColumn key={step}>
            <Paper>
              <div>
                <strong>{page.label}</strong>
                <small>B / {String(year).slice(-2)}</small>
              </div>
              {page.content}
            </Paper>
            {page.action}
          </PaperColumn>
        )}
        <footer>
          {step > 1 && (
            <button aria-label="이전" onClick={() => go(step - 1)}>
              ←
            </button>
          )}
          <button onClick={() => go(step === LAST_STEP ? 1 : step + 1)}>
            {step === 1
              ? '열어보기 →'
              : step === LAST_STEP
                ? '처음부터 보기'
                : '다음 →'}
          </button>
          <small>
            {String(step).padStart(2, '0')} / {LAST_STEP}
          </small>
        </footer>
      </section>
    </Container>
  );
};
export default RecapBook;

export const Notice = styled.main`
  min-height: 100svh;

  display: grid;
  gap: 20px;
  align-content: center;
  justify-items: center;

  background: #faf6ec;
  color: #182426;

  a,
  button {
    text-decoration: underline;
  }
`;
const Container = styled.main`
  --accent: ${({ theme }) => theme.colors.primaryBomBom};

  min-height: 100svh;
  padding: 0 max(6vw, calc((100vw - 1200px) / 2));

  background: radial-gradient(ellipse at 70% 40%, #fffdf7, #f8f4e9);
  color: #1d282a;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', sans-serif;

  overflow-wrap: anywhere;
  word-break: keep-all;

  &[inert] > * {
    visibility: hidden;
  }

  header,
  footer,
  nav {
    display: flex;
    gap: 12px;
    align-items: center;
  }

  header {
    height: 78px;
  }

  small {
    color: #68675f;
    font: ${({ theme }) => theme.fonts.t4Regular};
  }


  header small {
    padding-left: 18px;
    border-left: 1px solid #bcb8af;

    font: ${({ theme }) => theme.fonts.t2Bold};
    letter-spacing: 0.16em;
  }

  header a {
    min-height: 44px;
    margin-left: auto;
    padding: 0 8px;

    display: inline-flex;
    align-items: center;

    font: ${({ theme }) => theme.fonts.t6Regular};
  }

  em {
    color: var(--accent);
    font-style: normal;
  }

  nav {
    gap: 5px;
  }

  nav button {
    height: 24px;

    flex: 1;

    background: linear-gradient(#ded9cd, #ded9cd) center/100% 3px no-repeat;
  }

  section {
    min-height: calc(100svh - 102px);
    padding: 28px 0 92px;

    display: grid;
    align-items: center;

    column-gap: 4%;
    grid-template-columns: 44% 52%;
    grid-template-rows: 2fr 1fr;
  }

  section > div:first-child {
    align-self: end;
  }

  section > div:first-child > b {
    color: #b94300;
    font: ${({ theme }) => theme.fonts.t6Bold};
  }

  h1 {
    margin: 20px 0;

    font: ${({ theme }) => theme.fonts.t16Bold};

    /* 엽서 옆 제목은 가용 폭과 앱의 큰 글자 상한을 함께 적용한다. */
    font-size: ${recapFontSize(2, 1, '2.8vw', 3.5)};
    line-height: 1.24;
    letter-spacing: -0.055em;
  }

  p {
    max-width: 380px;

    color: #585852;
    font: ${({ theme }) => theme.fonts.t7Regular};

  }

  footer {
    min-width: 0;
    margin-top: 34px;

    flex-wrap: wrap;
    align-self: start;
  }

  footer button {
    width: 54px;
    min-height: 54px;
    border: 1px solid #bcb8af;
    border-radius: 40px;

    font: ${({ theme }) => theme.fonts.t7Bold};
  }

  nav button[aria-current],
  nav button:hover {
    background-image: linear-gradient(var(--accent), var(--accent));
  }


  footer button:last-of-type {
    width: auto;
    min-width: 145px;
    padding: 4px 20px;
    border: none;

    background: #1d282a;
    color: white;
  }

  footer button:hover {
    background: #c74600;
    color: white;
  }

  footer small {
    margin-left: 6px;
    white-space: nowrap;
  }

  @media (width <=760px) {
    padding: 0 6vw;

    header {
      height: 54px;
    }

    header small {
      display: none;
    }

    section {
      min-height: calc(100svh - 78px);
      padding: 16px 0 28px;

      display: flex;
      gap: 16px;
      flex-direction: column;
      align-items: stretch;
      justify-content: center;
    }

    section > div:first-child,
    footer {
      align-self: stretch;
    }

    h1 {
      margin: 10px 0;
      font-size: ${recapFontSize(1.625, 1, '3.3vw', 2.25)};
    }

    p {
      font: ${({ theme }) => theme.fonts.t6Regular};
    }

    footer {
      margin: 0;
      justify-content: center;
    }

    footer button {
      min-height: 46px;
    }
  }
`;
const Art = styled.figure`
  margin: 0;
  grid-area: 1/2/3/3;

  img {
    width: 100%;
    max-height: 60vh;

    display: block;

    object-fit: contain;
  }

  @media (width <=760px) {
    img {
      max-height: 36svh;
    }
  }
`;
const PaperColumn = styled.div`
  min-width: 0;

  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;

  grid-area: 1/2/3/3;
`;

const Paper = styled.figure`
  position: relative;
  width: 100%;
  min-width: 0;
  max-width: 490px;
  margin: 0 auto;
  padding: clamp(20px, 3vw, 40px);
  border-radius: 5px;
  box-shadow:
    0 15px 48px #51341a14,
    0 3px 7px #51341a0d;

  display: grid;
  gap: 18px;

  background: #fffdf9;

  grid-template-columns: minmax(0, 1fr);

  &::before {
    position: absolute;
    height: 5px;

    background: repeating-linear-gradient(
      -45deg,
      var(--accent) 0 12px,
      transparent 12px 19px,
      #587ba1 19px 31px,
      transparent 31px 38px
    );

    content: '';
    inset: 0 0 auto;
  }

  > div:first-child {
    padding-bottom: 18px;
    border-bottom: 1px dashed #c9c3b7;

    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: space-between;
  }

  > small {
    text-align: center;
  }


  > div:first-child small {
    font: ${({ theme }) => theme.fonts.t3Bold};
    letter-spacing: 0.1em;
  }

  img {
    border-radius: 12px;
    object-fit: cover;
  }

  @media (width <=760px) {
    gap: 12px;
  }
`;
const Ticket = styled.div`
  padding: 36px 0;

  display: grid;
  gap: 20px;
  justify-items: center;

  > span {
    font: ${({ theme }) => theme.fonts.t3Bold};
    letter-spacing: 0.2em;
  }
`;
const DesktopBreak = styled.br`
  @media (width <= 760px) {
    display: none;
  }
`;

const TitleLine = styled.span`
  display: block;
  container-type: inline-size;
`;

const FittedName = styled.span<{ length: number }>`
  display: block;

  /* 긴 닉네임과 호칭이 한 줄에 들어갈 때까지만 키운다. */
  font-size: min(1em, ${({ length }) => 100 / length}cqi);
  white-space: nowrap;
`;

const Grid = styled.div`
  display: grid;
  gap: 20px 12px;

  grid-template-columns: repeat(auto-fit, minmax(min(100%, max(45%, 7rem)), 1fr));

  strong {
    margin-top: 6px;

    display: block;

    font: ${({ theme }) => theme.fonts.t9Bold};
  }

  div:first-child {
    color: var(--accent);
  }
`;
const ArticleLink = styled(Link)`
  padding: 8px 0;

  display: flex;
  gap: 12px;
  align-items: baseline;

  font: ${({ theme }) => theme.fonts.t6Bold};

  &:hover {
    text-decoration: underline;
  }

  i {
    width: 14px;
    height: 20px;

    flex-shrink: 0;

    background: var(--accent);

    clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 74%, 0 100%);
  }

  > div {
    min-width: 0;
  }

  blockquote {
    overflow: hidden;
    margin: 0 0 8px;

    display: -webkit-box;

    -webkit-box-orient: vertical;
    -webkit-line-clamp: 4;
  }
` as typeof Link;

const BookmarkTitle = styled.span`
  overflow: hidden;

  display: -webkit-box;

  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
`;

const HighlightSource = styled.small`
  display: flex;
  gap: 8px;

  span {
    overflow: hidden;

    white-space: nowrap;

    text-overflow: ellipsis;
  }

  time {
    flex-shrink: 0;
  }

  time::before {
    margin-right: 8px;
    content: '/';
  }
`;

const CommunityNote = styled.span`
  margin-bottom: 6px;

  display: block;

  text-wrap: pretty;

  span {
    margin-top: 12px;
    display: block;
  }

  strong {
    color: #1d282a;
  }


`;
