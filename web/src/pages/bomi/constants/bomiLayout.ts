// 모바일 꾸미기 화면의 미리보기 높이(BomiStage)
export const MOBILE_STAGE_HEIGHT = 260;

// 미리보기와 카테고리 탭을 위에 붙여 둘 최소 화면 높이(px).
// 헤더·미리보기·탭(약 345px)과 저장 바·하단 탭(약 136px)을 빼고도 아이템이 한 줄 넘게 보이는 높이다.
// 가로로 돌린 폰이나 주소창이 높이를 차지하는 작은 폰 브라우저에서는 붙이지 않고 화면 전체를 스크롤한다.
// stylelint가 @media 안의 변수를 읽지 못해 BomiEditor의 PreviewArea·OptionGrid @media에는 640px을 그대로 썼다. 바꾸면 함께 바꾼다.
export const STICKY_PREVIEW_MIN_VIEWPORT_HEIGHT = 640;
export const STICKY_PREVIEW_MEDIA_QUERY = `(height >= ${STICKY_PREVIEW_MIN_VIEWPORT_HEIGHT}px)`;

// 위에 붙은 미리보기·탭 영역의 높이(px). 미리보기에서 시트가 겹친 만큼(24) 빼고 시트 위 여백(8)과 탭 줄(45)을 더했다.
export const STICKY_PREVIEW_HEIGHT = MOBILE_STAGE_HEIGHT - 24 + 8 + 45;
