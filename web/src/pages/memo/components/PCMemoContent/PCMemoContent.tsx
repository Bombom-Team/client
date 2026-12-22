import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useRef, useState } from 'react';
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
  const isMobile = useDevice() === 'mobile';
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
    isRefetchError,
    isFetching,
    refetch,
  } = useQuery(queries.memoArchive(newsletterId));
  const highlightContent = data ?? [];
  useTrackedView(
    'memo_list_viewed',
    { count: highlightContent.length },
    !!data,
  );
  if (isLoadingError || (isRefetchError && !highlightContent.length))
    return (
      <Button disabled={isFetching} onClick={() => void refetch()}>
        메모를 다시 불러오기
      </Button>
    );
  if (!isLoading && !highlightContent.length)
    return <EmptyLetterCard title={t('archive.memo.empty')} />;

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
  const totalPages = Math.ceil(matches.length / MEMO_PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(0, totalPages - 1));
  const visible = matches.slice(
    currentPage * MEMO_PAGE_SIZE,
    (currentPage + 1) * MEMO_PAGE_SIZE,
  );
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
      {isRefetchError && (
        <RefreshNotice>
          <StatusText role="status">
            최신 메모를 불러오지 못했어요. 이전 내용을 표시하고 있어요.
          </StatusText>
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
          <List isMobile={isMobile} hidden={isMobile && Boolean(selected)}>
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
            <MemoList aria-label="메모 목록">
              {visible.map(({ key, latest: item, notes, preview }) => (
                <ListItem isMobile={isMobile} key={key}>
                  <Choice
                    isMobile={isMobile}
                    type="button"
                    aria-pressed={isMobile ? undefined : active?.key === key}
                    onClick={() => select(key)}
                  >
                    <ChoiceHeading>
                      <ChoiceTitle>
                        {item.articleTitle || '제목 없음'}
                      </ChoiceTitle>
                      {notes.length > 1 && (
                        <CountBadge
                          aria-label={`메모 ${notes.length}개`}
                          role="img"
                        >
                          {notes.length}
                        </CountBadge>
                      )}
                    </ChoiceHeading>
                    <Preview>{preview?.memo?.trim() || preview?.text}</Preview>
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
                        {item.newsletterName || '뉴스레터'}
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
              <EmptyMessage>검색 결과가 없어요.</EmptyMessage>
            )}
          </List>
          {article && (!isMobile || selected) && (
            <Paper ref={detailRef}>
              {isMobile && (
                <Back type="button" onClick={() => select(null)}>
                  ‹ 메모 목록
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
                    {article.articleTitle || '제목 없음'}
                  </ArticleLink>
                ) : (
                  '삭제된 아티클'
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
                  <NoteCount>메모 {active.notes.length}개</NoteCount>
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
                <RecordNav aria-label="아티클 이동">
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
                          requestAnimationFrame(() =>
                            detailRef.current?.scrollIntoView({
                              block: 'start',
                            }),
                          );
                        }}
                      >
                        <NeighborLabel>{label}</NeighborLabel>
                        <NeighborTitle>
                          {row.latest.articleTitle || '제목 없음'}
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
const Paper = styled.article`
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
