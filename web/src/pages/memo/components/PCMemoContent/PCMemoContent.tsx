import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import Pagination from '@/components/Pagination/Pagination';
import Skeleton from '@/components/Skeleton/Skeleton';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import EmptyLetterCard from '@/pages/today/components/EmptyLetterCard/EmptyLetterCard';

import { formatDateInSeoul } from '@/utils/date';

const MEMO_PAGE_SIZE = 12;

interface PCMemoContentProps {
  newsletterId?: number;
  onPageChange: (page: number) => void;
  page: number;
}

export default function PCMemoContent({
  newsletterId,
  onPageChange,
  page,
}: PCMemoContentProps) {
  const { t } = useTranslation();
  const detailRef = useRef<HTMLElement>(null);
  const device = useDevice();
  const isMobile = device === 'mobile';
  const [selectedId, select] = useState<string | null>(null);
  const [keyword, search] = useState('');
  const [previousNewsletterId, setPreviousNewsletterId] =
    useState(newsletterId);
  if (previousNewsletterId !== newsletterId) {
    setPreviousNewsletterId(newsletterId);
    select(null);
  }

  const {
    data,
    isLoading,
    isLoadingError,
    hasNextPage,
    fetchNextPage,
    isFetchNextPageError,
    isError,
    isRefetchError,
    isFetching,
    refetch,
  } = useInfiniteQuery(queries.memoArchive(newsletterId));
  const loadedPages = data?.pages.length ?? 0;
  useEffect(() => {
    if (hasNextPage && !isFetching && !isError) {
      void fetchNextPage({ cancelRefetch: false });
    }
  }, [loadedPages, hasNextPage, isFetching, isError, fetchNextPage]);

  const highlightContent = useMemo(() => {
    const notes = data?.pages.flatMap((page) => page.content ?? []) ?? [];
    return Array.from(new Map(notes.map((note) => [note.id, note])).values());
  }, [data]);
  useTrackedView(
    'memo_list_viewed',
    { count: data?.pages[0]?.totalElements ?? highlightContent.length },
    !!data,
  );
  if (isLoadingError || (isRefetchError && !highlightContent.length))
    return (
      <Button disabled={isFetching} onClick={() => void refetch()}>
        {t('archive.memo.reload')}
      </Button>
    );
  if (!isLoading && !hasNextPage && !highlightContent.length)
    return <EmptyLetterCard title={t('archive.memo.empty')} />;

  const term = keyword.trim().toLocaleLowerCase();
  const containsTerm = (value?: string) =>
    Boolean(term && value?.toLocaleLowerCase().includes(term));
  type Note = (typeof highlightContent)[number];
  const groups = new Map<string, [Note, ...Note[]]>();
  const newestFirst = [...highlightContent].sort(
    (a, b) => timestamp(b.createdAt) - timestamp(a.createdAt),
  );
  for (const note of newestFirst) {
    const key = note.articleId
      ? `article-${note.articleId}`
      : `note-${note.id}`;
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
        !term || [note.articleTitle, note.memo, note.text].some(containsTerm),
    ),
  })).filter((group) => group.preview);
  const totalPages = Math.ceil(matches.length / MEMO_PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(0, totalPages - 1));
  const visible = matches.slice(
    currentPage * MEMO_PAGE_SIZE,
    (currentPage + 1) * MEMO_PAGE_SIZE,
  );
  const selected = visible.find((item) => item.key === selectedId);
  const isMobileDetail = isMobile && Boolean(selected);
  const scrollToDetail = () => {
    requestAnimationFrame(() =>
      detailRef.current?.scrollIntoView({ block: 'start' }),
    );
  };
  const active = selected ?? visible[0];
  const article = active?.latest;
  const activeIndex = active ? matches.indexOf(active) : -1;
  const neighbors = [
    { label: t('archive.memo.previousArticle'), index: activeIndex - 1 },
    { label: t('archive.memo.nextArticle'), index: activeIndex + 1 },
  ];
  return (
    <>
      <SummaryBar hidden={isMobileDetail}>
        {isLoading ? (
          <Skeleton width="80px" height="20px" />
        ) : (
          <ResultsInfo>
            {t('archive.memo.summary', {
              articles: matches.length,
              notes: matches.reduce(
                (total, group) => total + group.notes.length,
                0,
              ),
            })}
          </ResultsInfo>
        )}
      </SummaryBar>
      {hasNextPage && !isError && (
        <StatusText role="status">{t('archive.memo.loadingMore')}</StatusText>
      )}
      {(isRefetchError || isFetchNextPageError) && (
        <RefreshNotice>
          <StatusText role="status">
            {isFetchNextPageError
              ? t('archive.memo.partialFailure')
              : t('archive.memo.refreshFailed')}
          </StatusText>
          <Button
            disabled={isFetching}
            onClick={() =>
              isFetchNextPageError ? void fetchNextPage() : void refetch()
            }
          >
            {t('archive.memo.retry')}
          </Button>
        </RefreshNotice>
      )}

      {!isLoading && (
        <Workspace isMobile={isMobile} data-mobile-detail={isMobileDetail}>
          <List isMobile={isMobile} hidden={isMobileDetail}>
            <Search
              type="search"
              name="memo-search"
              autoComplete="off"
              aria-label={t('archive.memo.searchLabel')}
              placeholder={t('archive.memo.searchPlaceholder')}
              value={keyword}
              onChange={(event) => {
                search(event.target.value);
                select(null);
                onPageChange(0);
              }}
            />
            <MemoList aria-label={t('archive.memo.list')}>
              {visible.map(({ key, latest: item, notes, preview }) => (
                <ListItem isMobile={isMobile} key={key}>
                  <Choice
                    isMobile={isMobile}
                    type="button"
                    aria-pressed={isMobile ? undefined : active?.key === key}
                    onClick={() => {
                      select(key);
                      if (isMobile) scrollToDetail();
                    }}
                  >
                    <ChoiceHeading>
                      <ChoiceTitle>
                        {item.articleTitle || t('archive.memo.untitled')}
                      </ChoiceTitle>
                      {notes.length > 1 && (
                        <CountBadge
                          aria-label={t('archive.memo.noteCount', {
                            count: notes.length,
                          })}
                          role="img"
                        >
                          {notes.length}
                        </CountBadge>
                      )}
                    </ChoiceHeading>
                    <Preview>
                      {containsTerm(preview?.text) &&
                      !containsTerm(preview?.memo)
                        ? preview?.text
                        : preview?.memo?.trim() || preview?.text}
                    </Preview>
                    <SourceIcon aria-hidden="true">
                      {item.newsletterImageUrl ? (
                        <NewsletterImage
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
                      <NewsletterName>
                        {item.newsletterName || t('archive.memo.newsletter')}
                      </NewsletterName>
                    </SourceMeta>
                    {item.createdAt && (
                      <MemoDate dateTime={item.createdAt}>
                        {formatDateInSeoul(item.createdAt)}
                      </MemoDate>
                    )}
                  </Choice>
                </ListItem>
              ))}
            </MemoList>
            {!visible.length && (
              <EmptyMessage>
                {hasNextPage
                  ? t('archive.memo.noLoadedResults')
                  : t('archive.memo.noResults')}
              </EmptyMessage>
            )}
          </List>
          {article && (!isMobile || selected) && (
            <Paper ref={detailRef} isPC={device === 'pc'}>
              {isMobile && (
                <Back type="button" onClick={() => select(null)}>
                  ‹ {t('archive.memo.list')}
                </Back>
              )}
              <ArticleTitle>
                {article.articleId ? (
                  <ArticleLink
                    to="/articles/$articleId"
                    params={{ articleId: String(article.articleId) }}
                    search={{ highlightId: active.preview?.id }}
                    onClick={() => {
                      const note = active.preview ?? article;
                      trackPostHogEvent('memo_article_clicked', {
                        article_id: note.articleId,
                        highlight_id: note.id,
                        has_memo: !!note.memo,
                      });
                    }}
                  >
                    {article.articleTitle || t('archive.memo.untitled')}
                  </ArticleLink>
                ) : (
                  t('archive.memo.deletedArticle')
                )}
              </ArticleTitle>
              <ArticleMeta>
                {article.newsletterImageUrl && (
                  <NewsletterImage
                    src={article.newsletterImageUrl}
                    alt=""
                    width={24}
                    height={24}
                  />
                )}
                {article.newsletterName && (
                  <NewsletterName>{article.newsletterName}</NewsletterName>
                )}
                {active.notes.length > 1 && (
                  <NoteCount>
                    {t('archive.memo.noteCount', {
                      count: active.notes.length,
                    })}
                  </NoteCount>
                )}
                {article.createdAt && (
                  <MemoDate dateTime={article.createdAt}>
                    {formatDateInSeoul(article.createdAt)}
                  </MemoDate>
                )}
              </ArticleMeta>
              {active.notes.map((note) => (
                <Entry key={note.id}>
                  <Quote hasMemo={Boolean(note.memo?.trim())}>
                    {note.text}
                  </Quote>
                  {note.memo?.trim() && <MemoText>{note.memo}</MemoText>}
                </Entry>
              ))}
              {matches.length > 1 && (
                <RecordNav aria-label={t('archive.memo.navigation')}>
                  {neighbors.map(({ label, index }) => {
                    const row = matches[index];
                    if (!row) return null;
                    return (
                      <NeighborButton
                        key={label}
                        type="button"
                        onClick={() => {
                          onPageChange(Math.floor(index / MEMO_PAGE_SIZE));
                          select(row.key);
                          scrollToDetail();
                        }}
                      >
                        <NeighborLabel>{label}</NeighborLabel>
                        <NeighborTitle>
                          {row.latest.articleTitle ||
                            t('archive.memo.untitled')}
                        </NeighborTitle>
                      </NeighborButton>
                    );
                  })}
                </RecordNav>
              )}
            </Paper>
          )}
        </Workspace>
      )}

      {totalPages > 1 && !isMobileDetail && (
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
const Workspace = styled.div<{ isMobile: boolean }>`
  display: grid;
  grid-template-columns: ${({ isMobile }) => (isMobile ? 'minmax(0, 1fr)' : 'minmax(180px, 34%) minmax(0, 1fr)')};
  gap: 16px;
  margin-bottom: 24px;

`;
const Search = styled.input`
  width: 100%; padding: 8px 12px; margin-bottom: 8px; border: 1px solid ${({ theme }) => theme.colors.stroke}; border-radius: 8px; background: ${({ theme }) => theme.colors.white};
`;
const List = styled.aside<{ isMobile: boolean }>`
  min-width: 0;
  max-height: ${({ isMobile }) => (isMobile ? 'none' : '70vh')};
  overflow-y: ${({ isMobile }) => (isMobile ? 'visible' : 'auto')};
  padding: ${({ isMobile }) => (isMobile ? '0' : '16px')};
  align-self: start;
  border: ${({ isMobile, theme }) => (isMobile ? 0 : `1px solid ${theme.colors.stroke}`)};
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.white};

`;
const SourceIcon = styled.i`
  grid-column: 1;
  width: 20px; height: 20px; border-radius: 4px; overflow: hidden;
  display: grid; place-items: center; background: ${({ theme }) => theme.colors.disabledBackground};
  color: ${({ theme }) => theme.colors.textSecondary}; font: ${({ theme }) => theme.fonts.t3Regular};

`;
const SourceMeta = styled.div`
  grid-column: 2;
  align-self: center;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 8px;
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};

`;
const ChoiceHeading = styled.div`
  grid-column: 1 / -1;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;

`;
const CountBadge = styled.small`
  flex: none;
  min-width: 20px;
  padding-inline: 4px;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.disabledBackground};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  min-height: 20px;
  display: grid;
  place-items: center;
  text-align: center;
`;
const Choice = styled.button<{ isMobile: boolean }>`
  grid-template-columns: 20px minmax(0, 1fr) auto;


  display: grid;
  gap: 8px;
  text-align: left;
  width: 100%;
  padding: ${({ isMobile }) => (isMobile ? '12px 0' : '12px')};
  cursor: pointer;
  border: ${({ isMobile }) => (isMobile ? 0 : '2px solid transparent')};
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.white};
  color: inherit;



  @media (hover: hover) { &:hover { background: ${({ theme }) => theme.colors.disabledBackground}; } }
  &[aria-pressed='true'] {
    background: ${({ theme }) => theme.colors.primaryInfo};
    color: ${({ theme }) => theme.colors.textPrimary};

  }
  &:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }

`;
const Paper = styled.article<{ isPC: boolean }>`
  /* 이전·다음 아티클로 옮겨 상단으로 스크롤할 때 고정 헤더에 가려지지 않게 한다 */
  scroll-margin-top: ${({ isPC, theme }) =>
    isPC
      ? `calc(${theme.heights.headerPC} + 40px)`
      : `calc(${theme.heights.headerMobile} + ${theme.safeArea.top})`};
  padding: clamp(16px, 3vw, 36px);
  align-self: start;
  width: 100%;
  box-sizing: border-box;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 20px;
  overflow-wrap: anywhere;
  background: ${({ theme }) => theme.colors.white};



`;
const ArticleMeta = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};


`;
const RecordNav = styled.nav`
  display: flex;
  gap: 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.dividers};
  margin-top: 12px;
  padding-top: 12px;




`;
const Back = styled.button`
  display: block; padding: 8px 0; margin-bottom: 12px;
  background: transparent; border: 0; color: ${({ theme }) => theme.colors.textSecondary}; cursor: pointer;
`;
const Entry = styled.section`
  padding: 16px 0;
  &:last-child { padding-bottom: 0; }
  & + & { border-top: 1px solid ${({ theme }) => theme.colors.dividers}; }





`;

const MemoList = styled.ul``;
const ListItem = styled.li<{ isMobile: boolean }>`
  & + & { border-top: ${({ isMobile, theme }) => (isMobile ? `1px solid ${theme.colors.stroke}` : 0)}; }
`;
const ChoiceTitle = styled.strong`
  min-width: 0;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  font: ${({ theme }) => theme.fonts.t5SemiBold};
`;
const Preview = styled.span`
  grid-column: 1 / -1;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;
const NewsletterImage = styled.img`
  border-radius: 4px;
  object-fit: cover;
`;
const NewsletterName = styled.b`
  word-break: keep-all;
  overflow-wrap: anywhere;
  font: ${({ theme }) => theme.fonts.t3SemiBold};
`;
const MemoDate = styled.time`
  align-self: center;
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;
const ArticleTitle = styled.h2`
  font: ${({ theme }) => theme.fonts.t9Bold};
`;
const ArticleLink = styled(Link)`
  color: inherit;
  &:hover { text-decoration: underline; }
` as typeof Link;
const Quote = styled.blockquote<{ hasMemo: boolean }>`
  margin: 0;
  padding: 4px 0 4px 16px;
  border-inline-start: 4px solid ${({ theme }) => theme.colors.primaryLight};
  white-space: pre-wrap;
  color: ${({ theme, hasMemo }) => (hasMemo ? theme.colors.textSecondary : 'inherit')};
  font: ${({ theme, hasMemo }) => (hasMemo ? theme.fonts.t5Regular : theme.fonts.t6Regular)};
`;
const MemoText = styled.p`
  margin: 12px 0 0;
  white-space: pre-wrap;
  font: ${({ theme }) => theme.fonts.t6Regular};
`;
const NeighborButton = styled.button`
  display: grid;
  gap: 4px;
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  background: transparent;
  border: 0;
  cursor: pointer;
  text-align: left;
  color: inherit;
  &:hover { text-decoration: underline; }
`;
const NeighborLabel = styled.small`
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const NeighborTitle = styled.span`
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`;
const NoteCount = styled.span``;
const EmptyMessage = styled.p``;
const StatusText = styled.span``;
