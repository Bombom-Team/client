import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { queries } from '@/apis/queries';
import Pagination from '@/components/Pagination/Pagination';
import Skeleton from '@/components/Skeleton/Skeleton';
import EmptyLetterCard from '@/pages/today/components/EmptyLetterCard/EmptyLetterCard';
import type { GetHighlightsParams } from '@/apis/highlight/highlight.api';

interface PCMemoContentProps {
  baseQueryParams: GetHighlightsParams;
  onPageChange: (page: number) => void;
  page: number;
  resetPage: () => void;
}

export default function PCMemoContent({
  baseQueryParams,
  onPageChange,
  page,
}: PCMemoContentProps) {
  const isMobile = useDevice() === 'mobile';
  const [selectedId, select] = useState<string | null>(null);
  const [keyword, search] = useState('');
  const { newsletterId } = baseQueryParams;
  const [previousNewsletterId, setPreviousNewsletterId] =
    useState(newsletterId);
  if (previousNewsletterId !== newsletterId) {
    setPreviousNewsletterId(newsletterId);
    select(null);
  }

  const {
    data: highlightContent = [],
    isLoading,
    isLoadingError,
    isRefetchError,
    isFetching,
    refetch,
  } = useQuery(queries.memoArchive(newsletterId));
  if (isLoadingError || (isRefetchError && !highlightContent.length))
    return (
      <Button disabled={isFetching} onClick={() => void refetch()}>
        메모를 다시 불러오기
      </Button>
    );
  if (!isLoading && !highlightContent.length)
    return <EmptyLetterCard title="메모한 뉴스레터가 없어요" />;

  const term = keyword.trim().toLocaleLowerCase();
  type Note = (typeof highlightContent)[number];
  const groups = new Map<string, [Note, ...Note[]]>();
  const newestFirst = [...highlightContent].sort(
    (a, b) => timestamp(b.createdAt) - timestamp(a.createdAt),
  );
  for (const note of newestFirst) {
    const key =
      note.articleId == null ? `note-${note.id}` : `article-${note.articleId}`;
    const group = groups.get(key);
    if (group) group.push(note);
    else groups.set(key, [note]);
  }
  const matches = Array.from(groups, ([key, notes]) => ({
    key,
    notes,
    latest: notes[0],
    preview: notes.find(
      (note) =>
        !term ||
        [note.articleTitle, note.memo, note.text].some((value) =>
          value?.toLocaleLowerCase().includes(term),
        ),
    ),
  })).filter((group) => group.preview);
  const totalPages = Math.ceil(matches.length / 12);
  const currentPage = Math.min(page, Math.max(0, totalPages - 1));
  const visible = matches.slice(currentPage * 12, (currentPage + 1) * 12);
  const selected = visible.find((item) => item.key === selectedId);
  const active = selected ?? visible[0];
  const article = active?.latest;
  const activeIndex = active ? matches.indexOf(active) : -1;
  const neighbors = [
    { label: '이전 아티클', index: activeIndex - 1 },
    { label: '다음 아티클', index: activeIndex + 1 },
  ];
  return (
    <>
      <SummaryBar hidden={isMobile && Boolean(selected)}>
        {isLoading ? (
          <Skeleton width="80px" height="20px" />
        ) : (
          <ResultsInfo>
            아티클 {matches.length}개 · 메모{' '}
            {matches.reduce((total, group) => total + group.notes.length, 0)}개
          </ResultsInfo>
        )}
      </SummaryBar>
      {isRefetchError && (
        <RefreshNotice>
          <span role="status">
            최신 메모를 불러오지 못했어요. 이전 내용을 표시하고 있어요.
          </span>
          <Button disabled={isFetching} onClick={() => void refetch()}>
            다시 시도
          </Button>
        </RefreshNotice>
      )}

      {!isLoading && (
        <Workspace
          isMobile={isMobile}
          data-mobile-detail={isMobile && Boolean(selected)}
        >
          <List data-mobile={isMobile} hidden={isMobile && Boolean(selected)}>
            <Search
              type="search"
              name="memo-search"
              autoComplete="off"
              aria-label="아티클 제목, 메모, 하이라이트 검색"
              placeholder="제목·메모·하이라이트 검색"
              value={keyword}
              onChange={(event) => {
                search(event.target.value);
                select(null);
                onPageChange(0);
              }}
            />
            <ul aria-label="메모 목록">
              {visible.map(({ key, latest: item, notes, preview }) => (
                <li key={key}>
                  <Choice
                    type="button"
                    aria-pressed={isMobile ? undefined : active?.key === key}
                    onClick={() => select(key)}
                  >
                    <ChoiceHeading>
                      <strong>{item.articleTitle || '제목 없음'}</strong>
                      {notes.length > 1 && (
                        <CountBadge
                          aria-label={`메모 ${notes.length}개`}
                          role="img"
                        >
                          {notes.length}
                        </CountBadge>
                      )}
                    </ChoiceHeading>
                    <span>{preview?.memo?.trim() || preview?.text}</span>
                    <SourceIcon aria-hidden="true">
                      {item.newsletterImageUrl ? (
                        <img
                          src={item.newsletterImageUrl}
                          alt=""
                          width={20}
                          height={20}
                        />
                      ) : (
                        item.newsletterName?.slice(0, 1) || '✉'
                      )}
                    </SourceIcon>
                    <SourceMeta>
                      <b>{item.newsletterName || '뉴스레터'}</b>
                    </SourceMeta>
                    {item.createdAt && (
                      <time dateTime={item.createdAt}>
                        {listDateLabel(item.createdAt)}
                      </time>
                    )}
                  </Choice>
                </li>
              ))}
            </ul>
            {!visible.length && <p>검색 결과가 없어요.</p>}
          </List>
          {article && (!isMobile || selected) && (
            <Paper>
              {isMobile && (
                <Back type="button" onClick={() => select(null)}>
                  ‹ 메모 목록
                </Back>
              )}
              <h2>
                {article.articleId ? (
                  <Link
                    to="/articles/$articleId"
                    params={{ articleId: String(article.articleId) }}
                    search={{ highlightId: article.id }}
                  >
                    {article.articleTitle || '제목 없음'}
                  </Link>
                ) : (
                  '삭제된 아티클'
                )}
              </h2>
              <ArticleMeta>
                {article.newsletterImageUrl && (
                  <img
                    src={article.newsletterImageUrl}
                    alt=""
                    width={22}
                    height={22}
                  />
                )}
                {article.newsletterName && <b>{article.newsletterName}</b>}
                {active.notes.length > 1 && (
                  <span>메모 {active.notes.length}개</span>
                )}
                {article.createdAt && (
                  <time dateTime={article.createdAt}>
                    {listDateLabel(article.createdAt)}
                  </time>
                )}
              </ArticleMeta>
              {active.notes.map((note) => (
                <Entry key={note.id} data-has-memo={Boolean(note.memo?.trim())}>
                  <blockquote>{note.text}</blockquote>
                  {note.memo?.trim() && <p>{note.memo}</p>}
                </Entry>
              ))}
              {matches.length > 1 && (
                <RecordNav aria-label="아티클 이동">
                  {neighbors.map(({ label, index }) => {
                    const row = matches[index];
                    if (!row) return null;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          onPageChange(Math.floor(index / 12));
                          select(row.key);
                        }}
                      >
                        <small>{label}</small>
                        <span>{row.latest.articleTitle || '제목 없음'}</span>
                      </button>
                    );
                  })}
                </RecordNav>
              )}
            </Paper>
          )}
        </Workspace>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage + 1}
          totalPages={totalPages}
          onPageChange={(pageNum) => {
            select(null);
            onPageChange(pageNum - 1);
          }}
        />
      )}
    </>
  );
}

const RefreshNotice = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const SummaryBar = styled.div`
  &[hidden] { display: none; }
  width: 100%;
  margin-bottom: 24px;

  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const ResultsInfo = styled.div`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const timestamp = (value?: string) => (value ? Date.parse(value) : 0);
const listDateFormatter = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Seoul',
});
const listDateLabel = (value: string) =>
  listDateFormatter
    .formatToParts(new Date(value))
    .filter(({ type }) => type !== 'literal')
    .map(({ value }) => value)
    .join('.');

const Workspace = styled.div<{ isMobile: boolean }>`
  display: grid;
  grid-template-columns: ${({ isMobile }) => (isMobile ? 'minmax(0, 1fr)' : 'minmax(180px, 34%) minmax(0, 1fr)')};
  gap: 16px;
  margin-bottom: 24px;

`;
const Search = styled.input`
  width: 100%; padding: 9px 12px; margin-bottom: 8px; border: 1px solid ${({ theme }) => theme.colors.stroke}; border-radius: 7px; background: ${({ theme }) => theme.colors.white};
`;
const List = styled.aside`
  &[data-mobile='true'] {
    max-height: none;
    overflow: visible;
    padding: 0;
    border: 0;
    li + li { border-top: 1px solid ${({ theme }) => theme.colors.stroke}; }
    li > button { padding: 14px 0; border: 0; }
  }
  min-width: 0; max-height: 70vh; overflow-y: auto; padding: 16px;
  align-self: start;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.white};

`;
const SourceIcon = styled.i`
  grid-column: 1;
  width: 20px; height: 20px; border-radius: 5px; overflow: hidden;
  display: grid; place-items: center; background: ${({ theme }) => theme.colors.disabledBackground};
  color: ${({ theme }) => theme.colors.textSecondary}; font: ${({ theme }) => theme.fonts.t3Regular};
  img { object-fit: cover; }
`;
const SourceMeta = styled.div`
  grid-column: 2;
  align-self: center;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 8px;
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};

  b { font-weight: 600; word-break: keep-all; overflow-wrap: anywhere; }

`;
const ChoiceHeading = styled.div`
  grid-column: 1 / -1;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
  strong { min-width: 0; }
`;
const CountBadge = styled.small`
  flex: none;
  min-width: 20px;
  padding-inline: 5px;
  border-radius: 10px;
  background: ${({ theme }) => theme.colors.disabledBackground};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  line-height: 20px;
  text-align: center;
`;
const Choice = styled.button`
  grid-template-columns: 20px minmax(0, 1fr) auto;
  time { align-self: center; color: ${({ theme }) => theme.colors.textSecondary}; font: ${({ theme }) => theme.fonts.t3Regular}; }
  strong, span { grid-column: 1 / -1; }
  display: grid;
  gap: 8px;
  text-align: left;
  width: 100%;
  padding: 10px 12px;
  cursor: pointer;
  border: 2px solid transparent;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.white};
  color: inherit;
  strong, span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  strong { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; font: ${({ theme }) => theme.fonts.t5SemiBold}; }
  span { color: ${({ theme }) => theme.colors.textSecondary}; font: ${({ theme }) => theme.fonts.t3Regular}; }
  @media (hover: hover) { &:hover { background: ${({ theme }) => theme.colors.disabledBackground}; } }
  &[aria-pressed='true'] {
    background: ${({ theme }) => theme.colors.primaryInfo};
    color: ${({ theme }) => theme.colors.textPrimary};

    span { color: ${({ theme }) => theme.colors.textSecondary}; }
  }
  &:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }

`;
const Paper = styled.article`
  padding: clamp(18px, 3vw, 36px);
  align-self: start;
  width: 100%;
  box-sizing: border-box;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 20px;
  overflow-wrap: anywhere;
  background: ${({ theme }) => theme.colors.white};
  h2 { font: ${({ theme }) => theme.fonts.t9Bold}; }
  a { color: inherit; }
  a:hover { text-decoration: underline; }
`;
const ArticleMeta = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
  padding-bottom: 18px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  img { border-radius: 5px; object-fit: cover; }
  b { font-weight: 700; }
`;
const RecordNav = styled.nav`
  display: flex;
  gap: 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.dividers};
  margin-top: 12px;
  padding-top: 12px;
  button {
    display: grid; gap: 4px; flex: 1; min-width: 0;
    padding: 8px 0; background: transparent; border: 0;
    cursor: pointer; text-align: left; color: inherit;
  }
  small { color: ${({ theme }) => theme.colors.textSecondary}; }
  span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  button:hover span { text-decoration: underline; }
`;
const Back = styled.button`
  display: block; padding: 8px 0; margin-bottom: 12px;
  background: transparent; border: 0; color: ${({ theme }) => theme.colors.textSecondary}; cursor: pointer;
`;
const Entry = styled.section`
  padding: 18px 0;
  &:last-child { padding-bottom: 0; }
  & + & { border-top: 1px solid ${({ theme }) => theme.colors.dividers}; }
  blockquote { margin: 0; padding: 4px 0 4px 14px; border-inline-start: 3px solid ${({ theme }) => theme.colors.primaryLight}; }
  blockquote, p { white-space: pre-wrap; font: ${({ theme }) => theme.fonts.t6Regular}; }
  &[data-has-memo='true'] blockquote { color: ${({ theme }) => theme.colors.textSecondary}; font: ${({ theme }) => theme.fonts.t5Regular}; }
  p { margin: 12px 0 0; line-height: 1.65; }
  time { display: block; margin-top: 8px; color: ${({ theme }) => theme.colors.textTertiary}; font: ${({ theme }) => theme.fonts.t3Regular}; }
`;
