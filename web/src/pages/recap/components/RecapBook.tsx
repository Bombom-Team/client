import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { Download } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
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
import RecapReturnLink from '@/components/RecapReturnLink/RecapReturnLink';
import { campaign } from '@/constants/recapCampaign';
import { useNewsletterCategoryName } from '@/hooks/useNewsletterCategoryName';
import { useLocale } from '@/libs/i18n/useLocale';
import { isChallengeAvailable } from '@/utils/challengeAvailability';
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
  hidden?: boolean;
}

const RecapBook = ({
  data,
  period,
  nickname,
  memberId,
  isChecking,
  step: requestedStep,
  go: navigateToStep,
}: Props) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const getCategoryName = useNewsletterCategoryName();
  const { reading, bookmarks, highlights, challenge } = data;
  const { articleCount, newsletterCount, monthly, topNewsletters } = reading;
  const categories = reading.categories.map((category) => ({
    ...category,
    name: getCategoryName(category.name),
  }));
  const annual =
    period.startDate === campaign.period.startDate &&
    period.endDate === campaign.period.endDate;
  const year = Number(period.endDate.slice(0, 4));
  const dates = `${period.startDate} — ${period.endDate}`;
  const name = nickname ? t('recap.name', { name: nickname }) : '';
  const summarySubject = name
    ? t('recap.summary', { name })
    : t('recap.summaryShort');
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
      label: annual ? t('recap.annual', { year }) : t('recap.title'),
      title: (
        <>
          {name && (
            <TitleLine>
              <FittedName length={nickname.length + 2}>{name},</FittedName>
            </TitleLine>
          )}
          {t('recap.cover', { year })}
          <br />
          <em>{t('recap.coverEnd')}</em>
        </>
      ),
      description: dates,
      content: <img alt="" src={stamp(period.endDate)} />,
    },
    {
      label: t('recap.volume'),
      title: (
        <Trans
          i18nKey="recap.books"
          count={volume.amount}
          values={{ amount: volume.amount.toLocaleString(locale) }}
          components={{ em: <em />, br: <br /> }}
        />
      ),
      description: (
        <>
          {communityBooks && (
            <CommunityNote>
              <strong>{message}</strong>
              <br />
              {encouragement}
              <span>
                <Trans
                  i18nKey="recap.together"
                  values={{ amount: communityBooks }}
                  components={{ strong: <strong />, br: <br /> }}
                />
              </span>
            </CommunityNote>
          )}
          <small>{volumeBasis()}</small>
        </>
      ),
      content: <Cumulative {...reading} characters={volume.characters} />,
    },
    {
      label: t('recap.newsletters'),
      title: (
        <Trans
          i18nKey="recap.variety"
          count={newsletterCount}
          components={{ line: <DesktopBreak /> }}
        />
      ),
      description: t('recap.varietyHint'),
      content: (
        <Ticket>
          <span>BOMBOM POST</span>
          <Big>
            {newsletterCount}
            <span>{t('recap.kinds', { count: newsletterCount })}</span>
          </Big>
          <small>{dates}</small>
        </Ticket>
      ),
    },
    {
      label: t('recap.top'),
      title:
        favorite &&
        favorite !== '뉴스레터' &&
        favorite !== 'Newsletter' &&
        favorite.length <= 12 ? (
          <Trans
            i18nKey="recap.favorite"
            values={{ name: favorite }}
            components={{ br: <br /> }}
          />
        ) : (
          t('recap.topTitle')
        ),
      description: t('recap.topHint'),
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
          <b>{t('recap.issueCount', { count: n.readCount })}</b>
        </Line>
      )),
    },
    {
      label: t('recap.topics'),
      title: categories[0]?.categoryId
        ? t('recap.topic', { name: categories[0].name })
        : t('recap.topicsTitle'),
      description: t('recap.topicsHint'),
      content: <Categories categories={categories} />,
    },
    {
      label: t('recap.monthly'),
      title:
        months.length === 1 ? (
          <Trans
            i18nKey="recap.peak"
            values={{ month: months[0] ?? '' }}
            components={{ br: <br /> }}
          />
        ) : (
          t('recap.max', { count: peak })
        ),
      description: [
        t('recap.mean', { count: average }),
        months.length > 1 && t('recap.ties', { months: months.join(', ') }),
      ]
        .filter(Boolean)
        .join(' '),
      content: <Monthly {...reading} />,
    },
    {
      label: t('recap.saved'),
      title: bookmarks.count ? (
        t('recap.savedTitle', { count: bookmarks.count })
      ) : (
        <Trans i18nKey="recap.savePrompt" components={{ br: <br /> }} />
      ),
      description: bookmarks.count ? (
        t('recap.savedHint')
      ) : (
        <Trans i18nKey="recap.saveHint" components={{ br: <br /> }} />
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
        <Ticket>{t('recap.noBookmarks')}</Ticket>
      ),
    },
    {
      label: t('recap.highlights'),
      title: highlights.length ? (
        <Trans i18nKey="recap.highlightTitle" components={{ br: <br /> }} />
      ) : (
        t('recap.highlightPrompt')
      ),
      description: highlights.length
        ? t('recap.highlightHint')
        : t('recap.addHighlight'),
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
        <Ticket>{t('recap.noHighlights')}</Ticket>
      ),
    },
    {
      hidden: !isChallengeAvailable(locale),
      label: t('recap.challenge'),
      title: challengeTitle,
      description: challengeDesc,
      content: <ChallengeCard challenge={challenge} />,
    },
    {
      label: t('recap.card'),
      title: (
        <>
          <TitleLine>
            {nickname.length > 5 ? (
              <>
                <FittedName length={nickname.length + 2}>
                  {t('recap.longName', { name: nickname })}
                </FittedName>
                {t('recap.longSummary')}
              </>
            ) : (
              <FittedName length={summarySubject.length}>
                {summarySubject}
              </FittedName>
            )}
          </TitleLine>
          {t('recap.summaryEnd')}
        </>
      ),
      description: t('recap.cardHint'),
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
            <Download size={16} aria-hidden /> {t('recap.save')}
          </Button>
          {saveState === 'failed' && <p role="alert">{t('recap.saveError')}</p>}
        </>
      ),
    },
    {
      label: t('recap.letter'),
      title: (
        <>
          {annual ? t('recap.nextYear', { year: year + 1 }) : t('recap.again')}
          <br />
          <em>{t('recap.togetherEnd')}</em>
        </>
      ),
      description: t('recap.thanks'),
      content: <img alt="" src={stamp(period.endDate, annual)} />,
    },
  ];
  // URL의 단계 번호는 언어와 무관하게 유지하고, 숨긴 단계로 들어오면 다음 장을 연다.
  const visiblePages = pages
    .map((item, index) => ({ ...item, routeStep: index + 1 }))
    .filter((item) => !item.hidden);
  const step =
    visiblePages.findIndex((item) => item.routeStep >= requestedStep) + 1;
  const page = visiblePages[step - 1];
  const lastStep = visiblePages.length;
  const previous = visiblePages[step - 2]?.routeStep;
  const next = visiblePages[step]?.routeStep;
  useEffect(() => {
    if (isChecking) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight' && next) navigateToStep(next);
      if (e.key === 'ArrowLeft' && previous) navigateToStep(previous);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigateToStep, isChecking, previous, next]);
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
        const target = dx < 0 ? next : previous;
        if (target) navigateToStep(target);
      }}
    >
      <header>
        <img src="/assets/avif/logo.avif" width="32" alt="" />
        <img
          src="/assets/avif/bombom-text-logo.avif"
          width="58"
          alt={t('recap.brand')}
        />
        <small>YEAR IN REVIEW</small>
        <RecapReturnLink />
      </header>
      <nav aria-label={t('recap.steps')}>
        {visiblePages.map(({ label, routeStep }, i) => (
          <button
            key={label}
            aria-label={label}
            aria-current={step === i + 1 ? 'step' : undefined}
            onClick={() => navigateToStep(routeStep)}
          />
        ))}
      </nav>
      <section>
        <div aria-live="polite">
          <b>✉ {page.label}</b>
          <h1>{page.title}</h1>
          <p>{page.description}</p>
        </div>
        {step === 1 || step === lastStep ? (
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
          {previous && (
            <button
              aria-label={t('recap.prev')}
              onClick={() => navigateToStep(previous)}
            >
              ←
            </button>
          )}
          <button onClick={() => navigateToStep(next ?? 1)}>
            {step === 1
              ? t('recap.start')
              : step === lastStep
                ? t('recap.restart')
                : t('recap.next')}
          </button>
          <small>
            {String(step).padStart(2, '0')} / {lastStep}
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
      min-height: calc(100dvh - 78px);
      padding: 16px 0 0;

      display: flex;
      gap: 16px;
      flex-direction: column;
      align-items: stretch;
    }

    section > div:first-child {
      margin-top: auto;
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
      position: sticky;
      bottom: 0;
      z-index: ${({ theme }) => theme.zIndex.content};
      margin: auto -6vw 0;
      padding: 16px 6vw calc(20px + var(--safe-area-inset-bottom));

      display: grid;
      gap: 8px;
      align-self: stretch;
      justify-content: center;

      background: linear-gradient(transparent, ${({ theme }) => theme.colors.recapFooter} 16px);

      grid-template-columns: 1fr min(46vw, 160px) 1fr;
    }

    footer button {
      width: 46px;
      min-height: 46px;

      justify-self: end;
    }

    footer button:last-of-type {
      width: 100%;
      min-width: 0;
      padding-inline: 8px;

      grid-column: 2;
    }

    footer small {
      margin-left: 0;

      justify-self: center;

      font-variant-numeric: tabular-nums;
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
