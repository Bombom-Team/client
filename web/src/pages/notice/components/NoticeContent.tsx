import { useDevice } from '@bombom/shared/ui-web';
import { getNoticeBodyStyles } from '@bombom/shared/ui-web/notice-body-styles';
import styled from '@emotion/styled';
import { renderTiptapJson } from '@/utils/tiptap/renderTiptapJson';
import { validateTiptapDoc } from '@/utils/tiptap/validateTiptapDoc';

interface NoticeContentProps {
  content?: string;
}

// 블로그와 동일한 Tiptap JSON 렌더러 재사용 (@tiptap 런타임 불필요)
// 기존 평문 공지는 validateTiptapDoc이 throw → 평문으로 폴백(줄바꿈 보존)
// 본문 스타일은 admin 에디터와 같은 shared 규칙을 쓴다
const NoticeContent = ({ content }: NoticeContentProps) => {
  const device = useDevice();
  const isMobile = device !== 'pc';

  if (!content) return null;

  try {
    const rendered = renderTiptapJson(validateTiptapDoc(content));
    return <Content isMobile={isMobile}>{rendered}</Content>;
  } catch {
    return <PlainText isMobile={isMobile}>{content}</PlainText>;
  }
};

export default NoticeContent;

const Content = styled.div<{ isMobile: boolean }>`
  width: 100%;

  ${({ isMobile }) => getNoticeBodyStyles({ isMobile })}
`;

const PlainText = styled.p<{ isMobile: boolean }>`
  width: 100%;
  ${({ isMobile }) => getNoticeBodyStyles({ isMobile })}
  white-space: pre-wrap;
`;
