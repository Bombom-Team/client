import { getNoticeBodyStyles } from '@bombom/shared/ui-web/notice-body-styles';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { EditorContent, useEditor } from '@tiptap/react';
import { parseTiptapDoc } from './noticeContent';
import { noticeExtensions } from './noticeExtensions';
import { translationLanguagesQueries } from '@/apis/translationLanguages/translationLanguages.query';
import { NOTICE_CATEGORY_LABELS, type Notice } from '@/types/notice';

interface NoticeDetailViewProps {
  notice: Notice;
  children?: React.ReactNode;
}

export function NoticeDetailView({ notice, children }: NoticeDetailViewProps) {
  const { data: languages = [] } = useQuery({
    ...translationLanguagesQueries.list(),
    enabled: Boolean(notice.translations?.length),
  });
  return (
    <Container>
      <LanguageCard aria-label="한국어">
        {Boolean(notice.translations?.length) && (
          <LanguageLabel>한국어</LanguageLabel>
        )}
        <HeaderContainer>
          <CategoryBadge category={notice.noticeCategory}>
            {NOTICE_CATEGORY_LABELS[notice.noticeCategory] ??
              notice.noticeCategory}
          </CategoryBadge>
          <Title>{notice.title}</Title>
          <DateText>{notice.createdAt}</DateText>
        </HeaderContainer>

        <NoticeBody content={notice.content} />
      </LanguageCard>
      {notice.translations?.map(({ language, title, content }) => (
        <LanguageCard key={language}>
          <LanguageLabel>
            {languages.find(({ code }) => code === language)?.label ?? language}
          </LanguageLabel>
          <HeaderContainer>
            <Title as="h2" lang={title ? language : 'ko'}>
              {title || '제목 번역 없음'}
            </Title>
          </HeaderContainer>
          <NoticeBody content={content ?? undefined} />
        </LanguageCard>
      ))}

      {children}
    </Container>
  );
}

function NoticeBody({ content }: { content?: string }) {
  const hasContent = Boolean(content?.trim());
  const richDoc = parseTiptapDoc(content);

  const editor = useEditor(
    {
      editable: false,
      extensions: noticeExtensions({ editable: false }),
      content: richDoc ?? '',
    },
    [content],
  );

  return (
    <Content>
      {!hasContent ? (
        <EmptyState>내용이 없습니다.</EmptyState>
      ) : richDoc ? (
        <EditorContent editor={editor} />
      ) : (
        // 기존 평문 공지 — 줄바꿈 보존(pre-wrap)
        <PlainText>{content}</PlainText>
      )}
    </Content>
  );
}

const Container = styled.div`
  max-width: 800px;
  margin: 0 auto;
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};
`;

const LanguageLabel = styled.p`
  margin: 0 0 ${({ theme }) => theme.spacing.md};
  color: ${({ theme }) => theme.colors.gray600};
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
`;

const LanguageCard = styled.section`
  min-width: 0;
  padding: ${({ theme }) => theme.spacing.xl};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.sm};

  background-color: ${({ theme }) => theme.colors.white};
`;

const Content = styled.div`
  max-width: 700px;
  margin: 0 auto;

  /* stylelint-disable-next-line selector-class-pattern */
  .ProseMirror {
    outline: none;

    ${getNoticeBodyStyles({ isMobile: false })}
  }
`;

const PlainText = styled.div`
  color: ${({ theme }) => theme.colors.gray700};
  font-size: ${({ theme }) => theme.fontSize.base};
  line-height: 1.6;
  white-space: pre-wrap;
`;

const EmptyState = styled.p`
  color: ${({ theme }) => theme.colors.gray500};
  text-align: center;
`;

const Title = styled.h1`
  margin: 0;

  flex: 1;

  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  font-size: ${({ theme }) => theme.fontSize['2xl']};
  line-height: 1.3;

  word-break: break-all;
`;

const HeaderContainer = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.xl};
  padding-bottom: ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};

  display: flex;
  gap: 8px;
  align-items: flex-start;
`;

const CategoryBadge = styled.span<{ category: string }>`
  margin-top: 6px;
  padding: 4px 8px;
  border-radius: 4px;

  flex-shrink: 0;

  background-color: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.white};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const DateText = styled.span`
  margin-top: 10px;
  margin-left: auto;

  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
  white-space: nowrap;
`;
