// Google(서치 콘솔 URL 검사 포함), Bing, 네이버(Yeti), 다음의 검색 봇
const SEARCH_BOT_UA_PATTERN =
  /Googlebot|Google-InspectionTool|bingbot|Yeti\/|compatible; Daum\//i;

export const isSearchBot = () =>
  SEARCH_BOT_UA_PATTERN.test(navigator.userAgent);
