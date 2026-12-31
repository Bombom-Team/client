import { css } from '@emotion/react';

const reset = css`
  @import url('https://fonts.googleapis.com/earlyaccess/nanumgothic.css');

  /* Reset 기본 스타일 */
  html,
  body,
  div,
  span,
  h1,
  h2,
  h3,
  h4,
  h5,
  h6,
  p,
  a,
  img,
  ul,
  ol,
  li,
  table,
  tr,
  th,
  td,
  form,
  label,
  fieldset,
  legend,
  input,
  textarea,
  button,
  article,
  aside,
  footer,
  header,
  nav,
  section,
  main,
  figure,
  figcaption {
    margin: 0;
    padding: 0;
    border: 0;

    font: inherit;
  }

  body {
    font-family:
      'Nanum Gothic',
      'Pretendard Variable',
      Pretendard,
      -apple-system,
      BlinkMacSystemFont,
      'Apple SD Gothic Neo',
      Roboto,
      'Noto Sans KR',
      'Segoe UI',
      'Malgun Gothic',
      'Apple Color Emoji',
      'Segoe UI Emoji',
      'Segoe UI Symbol',
      sans-serif;
    line-height: 1;
  }

  ol,
  ul {
    list-style: none;
  }

  table {
    border-collapse: collapse;
    border-spacing: 0;
  }

  * {
    box-sizing: border-box;
  }

  button {
    border: none;

    background-color: transparent;

    cursor: pointer;

    :disabled {
      cursor: not-allowed;
    }
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  p,
  span {
    white-space: pre-wrap;
  }

  html {
    font-size: 87.5%;

    @media (min-width: 768px) {
      font-size: 100%;
    }

    --safe-area-inset-top: env(safe-area-inset-top, 0px);
    --safe-area-inset-bottom: env(safe-area-inset-bottom, 0px);

    -webkit-tap-highlight-color: rgb(0 0 0 / 0%);

    touch-action: pan-x pan-y;
    -webkit-touch-callout: none;

    user-select: none;

    /* 스크롤이 없는 화면으로 옮겨도 본문이 옆으로 밀리지 않게 스크롤바 자리를 항상 비워 둔다 */
    scrollbar-gutter: stable;
  }

  html.webview {
    --safe-area-inset-top: 0px;
    --safe-area-inset-bottom: 0px;
  }

  /* 앱은 OS 글자 크기를 따라 글자가 커져 줄바꿈이 잦다. 단어 중간에서 끊기지 않게 띄어쓰기에서 줄을 바꾼다. */
  html.webview body {
    overflow-wrap: break-word;
    word-break: keep-all;
  }

  /*
   * 제목이 여러 줄이 되면 마지막 줄에 한 단어만 남지 않게 줄 길이를 맞춘다.
   * text-wrap은 white-space: nowrap을 덮어쓰므로, 컴포넌트 스타일이 항상 이기도록 :where로 우선순위를 0으로 둔다.
   */
  :where(html.webview) :where(h1, h2, h3) {
    text-wrap: balance;
  }
`;

export default reset;
