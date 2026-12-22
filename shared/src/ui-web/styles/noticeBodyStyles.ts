import { theme } from '../../core/theme';

// 공지 본문(Tiptap JSON)의 공통 스타일. web 렌더러(renderTiptapJson)와 admin 에디터·상세(ProseMirror)가
// 같은 태그 구조를 만들기 때문에, 이 규칙을 본문 wrapper 안에 넣어 두 화면을 같은 모양으로 맞춘다.
// admin은 emotion Theme 타입이 달라 ui-web index 대신 `@bombom/shared/ui-web/notice-body-styles`로 이 파일만 import한다.

const BODY_LINE_HEIGHT = 1.7;

interface GetNoticeBodyStylesParams {
  isMobile: boolean;
}

export const getNoticeBodyStyles = ({ isMobile }: GetNoticeBodyStylesParams) => {
  const { fonts, colors } = theme;

  return `
    color: ${colors.textPrimary};
    font: ${isMobile ? fonts.t6Regular : fonts.t7Regular};
    line-height: ${BODY_LINE_HEIGHT};
    word-break: keep-all;
    overflow-wrap: break-word;

    & > :first-child {
      margin-top: 0;
    }

    p {
      margin: 0 0 16px;
    }

    /* 운영자가 넣은 빈 줄: admin(ProseMirror)은 <br>로 한 줄 높이를 차지하므로 web도 한 줄 높이로 맞춘다 */
    p:empty {
      min-height: ${BODY_LINE_HEIGHT}em;
    }

    h1,
    h2,
    h3,
    h4,
    h5,
    h6 {
      margin: ${isMobile ? '32px' : '40px'} 0 12px;
    }

    h1 {
      font: ${isMobile ? fonts.t9Bold : fonts.t10Bold};
    }

    h2 {
      font: ${isMobile ? fonts.t8Bold : fonts.t9Bold};
    }

    h3 {
      font: ${isMobile ? fonts.t7Bold : fonts.t8Bold};
    }

    h4,
    h5,
    h6 {
      font: ${isMobile ? fonts.t6Bold : fonts.t7Bold};
    }

    ul,
    ol {
      margin: 0 0 16px;
      padding-left: 24px;
    }

    ul {
      list-style: disc;
    }

    ol {
      list-style: decimal;
    }

    li {
      margin-bottom: 8px;
    }

    li > p {
      margin: 0;
    }

    blockquote {
      margin: 0 0 16px;
      padding-left: 16px;
      border-left: 3px solid ${colors.dividers};

      color: ${colors.textSecondary};
    }

    mark {
      padding: 0 2px;

      background-color: ${colors.primaryLight};
      color: inherit;
    }

    a {
      color: ${colors.primaryBomBom};
      text-decoration: underline;
    }

    s {
      color: ${colors.textSecondary};
    }

    code {
      padding: 1px 4px;
      border-radius: 4px;

      background: ${colors.backgroundHover};
      color: ${colors.textPrimary};
      font-family: 'Courier New', Consolas, monospace;
      font-size: 0.875em;
    }

    pre {
      margin: 0 0 16px;
      padding: 16px;
      border-radius: 8px;

      background: #1e1e2e;

      overflow-x: auto;

      code {
        padding: 0;
        border-radius: 0;

        background: none;
        color: #cdd6f4;
        font-size: 0.875rem;
        line-height: 1.6;
      }
    }

    /* 크기를 지정하지 않은 이미지는 본문 폭에 맞추고, 지정한 이미지는 그 px을 유지하되 화면보다 커지지 않게 한다 */
    img {
      max-width: 100%;
      height: auto;
      margin: 8px 0;
      border-radius: 8px;

      display: block;
    }

    img:not([width]) {
      width: 100%;
    }

    p[data-caption] {
      margin-bottom: 8px;

      color: ${colors.textSecondary};
      font: ${fonts.t4Regular};
    }

    hr {
      margin: 24px 0;
      border: none;
      border-top: 1px solid ${colors.dividers};
    }
  `;
};
