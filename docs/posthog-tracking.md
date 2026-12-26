# 봄봄 PostHog 사용자 행동 측정 설계

개선안을 내기 전에 기존 화면의 사용률과 전환율을 알 수 있어야 한다. 분석 일정과 관계없이 아래 기능 전체를 수집 대상으로 삼는다. 새 기능도 처음 공개할 때부터 노출과 사용 결과를 함께 남긴다.

## 도메인 정책

### 측정 범위

| 대상 | 포함 범위와 경계 |
| --- | --- |
| 봄봄 웹과 앱 안의 웹 화면 | 비회원 공개 화면부터 로그인 후 개인 기록까지 포함한다. 같은 행동은 같은 이름으로 기록한다. |
| 앱 자체 화면 | 로그인, 알림, 외부 브라우저 전환, 이미지 저장, 업데이트 등 앱에서만 확인할 수 있는 행동을 포함한다. |
| 매일메일 | 봄봄에서 이동한 뒤 구독하거나 답안을 확인하는 과정까지 포함한다. 서비스 간 사용자 연결이 확인되기 전에는 각각의 도달률만 계산한다. |
| 외부 구독처와 서버 | 외부 이동, 구독 확정, 첫 수신을 구분한다. 서버 확인이 필요한 성과는 아래 별도 표를 따른다. |
| 운영자 화면 | 회원의 제품 사용 지표에서 제외한다. |

### 개선 전후를 비교하는 기준

- 기능을 쓸 수 있었던 사람, 기능을 실제로 본 사람, 시도한 사람, 성공한 사람을 구분한다. 화면에 나타났다는 사실만으로 사용자가 내용을 읽었다고 판단하지 않는다.
- 최초 사용과 반복 사용은 같은 이벤트의 발생 이력으로 계산한다. 수집을 시작하기 전의 이력을 모르면 ‘관측 기간 내 최초’로 표시한다. 수집 전 기간은 결측으로 둔다.
- 사용자 의도와 처리 결과를 연결한다. 취소는 사용자가 직접 취소한 경우에만 인정한다. 뒤로 가기, 앱 종료, 응답 누락은 취소나 실패로 추정하지 않는다.
- 개편 전후에는 대상 사용자, 집계 단위, 관찰 기간, 시간대와 성공 조건을 유지한다. 정의가 달라지면 버전을 나눠 비교 가능한 기간을 표시한다. 화면 구성만 바뀌면 같은 행동 이름을 유지하고 노출된 화면 버전을 구분한다.

| 비교할 지표 | 분모 | 분자 |
| --- | --- | --- |
| 마이페이지 통계 도달률 | 읽기 활동을 연 사용자 | 해당 통계가 실제로 보인 사용자 |
| 통계 조작률 | 조작 가능한 통계를 본 사용자 | 같은 방문에 날짜·지표·카테고리 등을 바꾼 사용자 |
| 카드 클릭률 | 화면 방문별로 노출된 카드 수 | 그중 같은 위치에서 한 번 이상 선택한 카드 수 |
| 읽기 완료율 | 미읽음 상태로 연 일반 아티클의 사용자·글 쌍 | 그중 관찰 기간에 읽음이 확인된 쌍 |
| 기록 재활용률 | 하이라이트 또는 메모를 만든 사용자 | 그중 다른 날 보관함에서 같은 기록의 원문을 다시 연 사용자 |
| 기능별 반복 사용률 | 기준일에 해당 기능을 성공적으로 사용한 사용자 | 이후 정한 기간 안에 다른 날 같은 기능을 다시 사용한 사용자 |

기간을 바꿀 수 있는 지표는 보고서에 관찰 기간을 명시하고 그 기간이 모두 지난 집단끼리 비교한다. 같은 날 여러 번 저장한 메모를 여러 날 사용한 것으로 세지 않는다.

## 구현 지침(정책)

아래 이벤트명과 속성은 설계안이다. 한 행 안에서 쉼표로 나열한 이름은 각각 독립된 사건이다. 화면별 표에 공통 규칙을 함께 적용한다.

### 공통 규칙

| 이벤트 | 보낼 때와 남길 값 |
| --- | --- |
| `screen_viewed` | 사용자가 화면에 진입할 때마다 `screen`, `view_id`, `source`를 남긴다. 뒤로 돌아오면 새 방문이다. 자동 이동의 중간 화면은 제외한다. |
| `screen_state_viewed` | 실제 표시된 `empty`, `blocked`, `error`, `maintenance`, `coming_soon` 상태와 사유를 기록한다. 빈 결과와 조회 실패를 구분한다. |
| `navigation_clicked` | 로고, 메뉴, 바로 가기, 뒤로 가기, 하단 링크, 빈 화면의 이동 버튼 등에서 출발 위치와 목적지를 남긴다. 전용 클릭 이벤트가 있으면 그쪽에만 남긴다. |
| `dialog_opened`, `dialog_closed` | 로그인 유도, 안내, 확인창, 도움말 등에서 종류와 닫은 방법을 남긴다. 전용 열기·닫기 이벤트가 있으면 대체한다. |
| `list_page_changed`, `list_more_loaded` | 페이지 전환 또는 추가 목록이 표시되면 목록 종류, 페이지, 수동·자동 여부를 남긴다. 미리 불러온 데이터는 제외한다. |
| `action_started`, `action_cancelled`, `action_failed`, `action_retried` | 아래 저장·수정·삭제·신청·공유 등에 전용 이벤트가 없는 단계에 적용한다. `action`은 해당 결과 이벤트명, `stage`는 실패·취소 지점, `error_type`은 정해진 사유 코드다. 자동 재시도는 새 시도로 세지 않는다. |
| `flow_exited` | 가입·신청·작성 등 여러 단계의 과정을 완료 전에 벗어난 사실을 관찰하면 마지막 단계와 이탈 경로를 남긴다. 관찰할 수 없는 이탈은 시작 후 정해진 기간 내 미완료로 분석한다. |

- 화면별 조회 이벤트는 콘텐츠가 표시된 시점을 뜻한다. 예를 들어 읽기 활동에 들어가 통계 조회가 실패하면 화면 방문과 오류만 남기고 해당 통계 노출은 보내지 않는다. 같은 화면에서 일부만 실패하면 그 영역에만 적용한다.
- 공통 속성은 `platform`(웹·iOS·Android), `layout`(모바일·태블릿·데스크톱), `surface`(웹·웹뷰·네이티브), `service`, `screen`, `view_id`, `source`, `is_logged_in`, `schema_version`이다. 개편·실험 시 실제로 본 `variant`를 추가한다. 로그인 전후로 이어지는 시도는 불투명한 `flow_id`로 연결한다.
- 카드에는 대상 ID, `section`, 1부터 시작하는 `position`, 목록 조건을 붙인다. 진입한 화면에도 출발 화면의 `origin_view_id`와 선택 위치를 전달한다. 검색·정렬·필터로 결과가 바뀌면 `list_id`를 새로 부여한다.
- 노출 기준은 화면이 활성화된 동안 영역의 50% 이상이 1초 연속 보이는 경우로 제안한다. 화면보다 큰 영역은 제목과 첫 내용이 보이는 구간을 기준으로 삼는다. 기준을 채우기 전에 직접 선택하면 해당 노출을 먼저 한 번만 기록한다. 같은 방문·목록·위치·대상은 다시 스크롤해도 한 번만 센다. 통계는 조회 월과 지표도 구분한다.
- 시도마다 `attempt_id`를 부여하고 처리 결과까지 유지한다. 성공은 저장이나 상태 변화가 확인된 때 한 번만 보낸다. 재조회, 화면 복원, 자동 저장 재전송, 앱과 웹의 중복 통지로 늘어나지 않아야 한다.

### 가입과 첫 추천

| 화면·행동 | 이벤트 | 구분 기준 |
| --- | --- | --- |
| 랜딩 | `landing_viewed`, `landing_section_viewed`, `landing_cta_clicked` | 주요 소개, 인기 뉴스레터, 시작하기, 앱 다운로드 위치 |
| 로그인 안내·소셜 로그인 | `login_guide_viewed`, `login_started`, `login_completed`, `login_failed` | 제공자, 로그인 요구 위치, 복귀 목적지. 신규 회원은 가입으로 이어지는 단계와 구분 |
| 회원가입 | `sign_up_started`, `signup_terms_changed`, `sign_up_submitted`, `sign_up_failed`, `sign_up` | 약관 선택, 제출, 검증 실패 항목, 계정 생성 성공. 재로그인은 가입에서 제외 |
| 가입 경로 설문 | `signup_source_selected`, `signup_source_saved` | 선택한 분류만 남기고 직접 입력한 설명은 제외 |
| 가입 후 추천 | `onboarding_step_viewed`, `onboarding_category_selected`, `onboarding_page_changed`, `onboarding_card_expanded` | 설문·추천, 카테고리, 이전·다음 묶음, 카드 펼침. 카드 노출과 구독은 아래 공통 이벤트 사용 |
| 추천 종료 | `onboarding_completed`, `onboarding_skipped` | 시작하기와 건너뛰기를 구분한다. 구독 창을 연 개수는 구독 건수와 별개다. |
| 헤더·계정 | `profile_menu_opened`, `subscription_email_copied`, `logout_completed` | 복사 성공 위치가 프로필인지 구독 과정인지 구분. 프로필 메뉴는 PC에만 있고, 모바일·태블릿은 하단 탭의 마이페이지 메뉴 화면이 대신한다 |

### 추천·뉴스레터·신규 신청

| 화면·행동 | 이벤트 | 구분 기준 |
| --- | --- | --- |
| 추천 홈 | `recommend_viewed`, `recommend_section_viewed`, `banner_impression`, `banner_clicked`, `carousel_moved` | 공지, 배너, 인기 뉴스레터, 챌린지, 랭킹, 앱 설치. 자동 넘김과 직접 이동 구분 |
| 뉴스레터 찾기 | `newsletter_category_selected`, `newsletter_search_opened`, `newsletter_search_performed` | 전체 포함 카테고리, 검색 길이 구간, 결과 수. 결과 0건 포함 |
| 카드 | `newsletter_impression`, `newsletter_clicked` | 랜딩·추천·가입 추천·유사 뉴스레터·신청 결과 등에서 같은 이름 사용 |
| 상세 | `newsletter_viewed`, `newsletter_tab_changed`, `newsletter_website_clicked`, `newsletter_archive_clicked`, `newsletter_preview_opened` | 뉴스레터 ID, 구독 여부, 소개·지난 소식, 외부 지난 소식 이동과 내부 미리보기 구분, 미리 본 글 ID |
| 구독 | `newsletter_subscribe_clicked`, `newsletter_subscription_started` | 로그인 유도에서 멈추면 클릭만 기록한다. 외부 이동 요청 또는 직접 구독 절차 시작 시 제공자와 위치를 남긴다. 미리보기 안의 구독도 포함한다. |
| 신청 게시판 | `newsletter_requests_viewed`, `request_tab_changed`, `request_like_changed` | 전체·내 신청, 목록·추천 후보·중복 안내에서 공감 추가 또는 해제 성공 |
| 신청 작성 | `newsletter_request_started`, `request_step_viewed`, `request_link_checked`, `request_duplicate_viewed`, `newsletter_request_completed` | 이름·링크·사유·확인·완료, 뒤로 이동, 사유 생략, 등록된 매체와 기존 신청 구분. 기존 신청 공감은 새 신청에서 제외 |

### 오늘·아티클·가이드 메일

| 화면·행동 | 이벤트 | 구분 기준 |
| --- | --- | --- |
| 오늘 | `today_viewed`, `today_empty_viewed`, `today_all_read` | 전체·미읽음 수, 수신 없음과 모두 읽음 구분. 한 건 이상 있고 마지막 미읽음 글을 읽었을 때만 달성으로 기록 |
| 주간 연속 읽기 | `streak_week_viewed`, `streak_week_clicked` | 연속 일수와 이동 목적지 |
| 글 목록 | `article_impression`, `article_clicked` | 오늘의 읽은 글·새 글, 하단 추천, 보관함, 검색 결과, 북마크, 가이드에서 `content_type`, `is_read`, `is_bookmarked` 구분 |
| 본문 | `article_opened`, `guide_opened`, `article_read_started` | 일반 글과 가이드의 본문 표시를 구분한다. 미리보기는 위의 미리보기 조회만 사용한다. 읽기 시작은 활성 상태에서 본문을 5초 본 시점으로 제안한다. |
| 진행과 이탈 | `article_scroll_reached`, `article_read_exited` | 본문 기준 25·50·75·100%를 방문당 한 번씩 기록한다. 이어 읽기 시작 위치, 최대 도달률, 활성 초, 종료 시점의 읽음 여부를 남긴다. 복원 위치까지의 구간을 새로 읽은 것으로 세지 않는다. |
| 읽음·적립 | `article_read_completed`, `article_read_credited`, `article_read_too_fast`, `guide_read_completed` | 아래 읽기 판정 기준 적용 |
| 읽기 도구 | `article_font_size_opened`, `article_font_size_changed`, `article_scroll_to_top`, `article_external_link_clicked` | 글 종류, 이전·이후 크기, 도구 위치, 링크 종류. 하단 다른 글 선택은 `article_clicked`로 연결 |

**읽기 판정** — 미읽음에서 읽음으로 바뀐 사실이 확인된 경우에만 완료로 센다. 읽기 카운트 적립 성공과 너무 빠른 읽기로 인한 미적립은 각각 서버 판정에 따라 기록한다. 판정 누락은 미적립으로 간주하지 않는다. 읽음 확인에 실패해도 적립이 확인됐다면 적립은 남긴다. 가이드와 미리보기는 일반 글 완료율에서 제외한다.

GA의 기존 읽기 완료 지표는 적립 기준을 유지한다. PostHog의 읽음과 비교하지 않고 `article_read_credited`와 비교한다. PostHog의 기존 완료 이력에서 이전 읽음 여부를 알 수 없는 기간은 새 기준과 분리한다.

### 하이라이트·메모

일반 글과 가이드 메일 모두에서 `content_type`, 글 ID, 기록 ID, 진입 위치를 남긴다. 기기에만 저장되는 기록은 `persistence=local`로 구분하고 다른 기기까지 이어진다고 가정하지 않는다.

| 화면·행동 | 이벤트 | 구분 기준 |
| --- | --- | --- |
| 본문 선택 | `article_text_selected`, `highlight_selected` | 새로 선택한 문장에 도구가 열린 경우와 기존 표시를 직접 선택한 경우. 원문 복원은 제외 |
| 표시 추가 | `highlight_create_clicked`, `highlight_created` | 직접 추가와 메모 작성에 필요한 자동 생성을 `trigger`로 구분한다. 자동 생성에는 추가 버튼 클릭을 보내지 않는다. |
| 표시 제거 | `highlight_deleted` | 본문 도구·메모 패널, 삭제 직전 `has_memo`. 함께 지워진 메모를 별도 삭제로 세지 않는다. |
| 메모 패널 | `memo_panel_opened`, `memo_panel_closed`, `memo_started` | 직접 펼침·새 선택·기존 표시에서 진입 구분. 패널을 열고 입력하지 않은 경우 작성 시작에서 제외 |
| 메모 저장 | `memo_created`, `memo_updated`, `memo_deleted` | 빈 내용에서 최초 저장, 기존 내용 변경, 하이라이트는 유지하고 내용만 지운 경우 |
| 메모 보관함 | `memo_list_viewed`, `memo_filter_applied`, `memo_article_clicked`, `memo_target_viewed` | 전체 기록 수, 뉴스레터 필터, 메모 유무, 원문 이동, 대상 표시가 실제 보인 시점. 삭제된 글 등으로 이동하지 못하면 사유만 기록 |

메모는 처음 내용을 바꿀 때부터 다른 기록으로 이동하거나 편집을 마칠 때까지 한 번의 편집으로 본다. 편집 전과 마지막 저장 성공 상태를 비교해 결과를 한 번만 남긴다. 자동 저장 횟수와 입력 횟수는 세지 않는다. 모두 실패하거나 원래 값으로 돌아오면 변경 성공을 남기지 않는다. 작성 중 패널이 닫혀도 진행 중인 저장 결과를 원래 편집에 연결한다.

### 보관함·북마크·가이드

| 화면·행동 | 이벤트 | 구분 기준 |
| --- | --- | --- |
| 보관함 | `storage_viewed`, `storage_filter_changed`, `storage_sort_changed` | 뉴스레터 선택·전체 복귀, 미읽음 전환, 최신순·오래된순. 북마크에서도 같은 조작은 화면으로 구분 |
| 검색 | `storage_search_opened`, `storage_search_performed` | 최소 길이 미달은 입력 오류로 구분한다. 확정된 결과 수와 검색 길이 구간을 남기고 글 선택은 `list_id`로 연결한다. |
| 용량 | `storage_usage_viewed`, `storage_usage_help_opened`, `storage_warning_viewed`, `storage_warning_dismissed` | 사용률 구간, 단순 닫기·다시 보지 않기 |
| 선택·삭제 | `storage_edit_mode_changed`, `article_selection_changed`, `article_delete_started`, `article_deleted` | 오늘·보관함·북마크, 단건·일괄, 전체 선택·해제, 선택 수, 북마크 포함 여부와 실제 삭제 수. 일괄 성공은 한 건으로 전송 |
| 북마크 | `bookmark_added`, `bookmark_removed`, `bookmark_list_viewed` | 목록·본문, 저장 당시 읽음 여부, 목록 수. 글 삭제로 함께 사라진 북마크는 직접 해제에서 제외 |
| 가이드 목록 | `guide_list_viewed` | 오늘과 보관함 바로 가기 등 진입 경로. 글 선택부터는 본문 표 적용 |

### 마이페이지·읽기 활동·랭킹

| 화면·행동 | 이벤트 | 구분 기준 |
| --- | --- | --- |
| 마이페이지 | `my_page_viewed`, `my_page_section_viewed` | 프로필, 읽기 활동, 구독, 챌린지, 리워드, 알림. 모바일 개별 진입과 넓은 화면에서 보이는 영역 모두 포함 |
| 마이페이지 메뉴 화면 | `navigation_clicked`, `my_page_section_viewed` | 모바일·태블릿의 `/my`. 하단 탭 진입은 `section: my_page`, 메뉴 화면 안의 이동은 `location: menu`와 목적지 `section`으로 남긴다. 읽기 통계 카드 노출은 `section: reading_activity`이며 읽기 활동 화면의 노출과는 `screen`으로 구분한다 |
| 봄이 꾸미기 | `navigation_clicked`, `bomi_saved` | 마이페이지 봄이 카드에서 `/my/bomi`로 이동하면 `section: bomi`, PC 사이드바는 `location: sidebar`, 모바일·태블릿 메뉴 화면은 `location: menu`. 저장에 성공하면 `bomi_saved`를 남긴다. 고른 아이템 값은 보내지 않는다 |
| 프로필 | `profile_viewed`, `profile_updated`, `withdrawal_started`, `withdrawal_completed` | 수정 항목명만 허용한다. 탈퇴 확인창을 닫으면 취소, 계정 삭제가 확인되면 완료 |
| 읽기 활동 | `reading_activity_viewed`, `reading_activity_month_changed` | 헤더·랭킹·주간 기록 등 진입 경로, 조회 월, 이전·다음 방향, 현재 월과의 차이 |
| 각 통계 | `reading_stat_viewed` | 아래 `stat`별로 실제 노출 및 `data_state` 기록. 순위 없음·기록 없음·조회 실패를 분리 |
| 활동 달력 | `reading_calendar_date_selected` | 선택한 날짜와 조회 월, 그날 읽은 수. 미래 날짜 등 선택할 수 없는 날 제외 |
| 추이·카테고리 | `reading_trend_metric_changed`, `reading_category_selected` | 다독·연속 읽기 전환, 선택한 분류. 같은 항목을 다시 눌러 변화가 없으면 제외 |
| 안내 | `streak_help_opened` | 연속 읽기 규칙을 직접 확인한 위치 |
| 구독 목록 | `subscription_list_viewed`, `newsletter_unsubscribe_started`, `newsletter_unsubscribed` | 구독 수, 일반·매일메일, 해지 확인과 실제 처리 구분. 외부 안내까지만 가능하면 해지 성공은 제외 |
| 외부 해지와 목록 정리 | `unsubscribe_external_clicked`, `subscription_removed_from_list` | 직접 취소하러 가기와 사용자가 취소했다고 확인한 뒤 목록에서 제거한 결과를 구분한다. 둘 다 외부 해지 확정 수에서 제외한다. |
| 내 챌린지 | `my_challenges_viewed`, `challenge_stats_viewed`, `challenge_medal_viewed`, `my_challenge_clicked` | 참여 현황, 메달 분포, 진행 중·완료 구분, 더 보기는 공통 추가 목록 이벤트 사용 |
| 리워드 | `rewards_viewed`, `reward_coupon_viewed` | 보유 수, 쿠폰 종류와 위치. 발급 내역을 확인해도 수령이나 사용으로 세지 않는다. |
| 추천 내 랭킹 | `leaderboard_viewed`, `leaderboard_tab_changed`, `my_rank_viewed`, `ranking_info_opened`, `ranking_reading_activity_clicked` | 리그·월간 다독·연속 읽기, 내 순위 유무, 챌린지·순위·연속 배지, 방어권, 갱신·집계 안내 |
| 랭킹 화면 | `ranking_viewed`, `leaderboard_viewed`, `leaderboard_tab_changed`, `ranking_info_opened`, `ranking_age_group_changed` | 추천 내 랭킹과 같은 이름을 쓰고 `screen`으로 구분한다. `metric`은 리그·월간·연속·루키·연간·구독자 수·열독률. 연령대를 바꾸면 전체 여부만 남기고 고른 연령대는 보내지 않는다 |
| 리그 | `league_tier_changed`, `league_result_viewed` | 둘러본 단계, 지난주 결과(승급·유지·강등)와 옮겨 간 단계. 결과 화면이 실제로 열린 경우만 센다 |

| 읽기 활동의 `stat` | 표시 내용과 해석 |
| --- | --- |
| `membership_days` | 봄봄과 함께한 일수 |
| `read_count`, `monthly_comparison` | 월간 읽은 수와 전월 대비 증감. 진행 중인 달의 동기간 비교와 마감 월 비교를 구분 |
| `reading_rank`, `streak_rank` | 다독왕·연속 읽기 순위. 현재 순위와 월말 확정 순위 구분 |
| `calendar` | 읽은 날 수와 일별 읽기 분포 |
| `trend` | 최근 6개월 추이와 표시 중인 지표 |
| `frequent_newsletters`, `category` | 자주 읽은 뉴스레터와 카테고리별 읽기 통계 |

한 카드에 함께 보인 수치의 노출률이 같으면 어느 쪽에 관심이 컸는지 판단할 수 없다. 날짜·지표 변경처럼 직접 조작한 행동과 이후 읽기 여부를 함께 본다.

### 챌린지

모든 단계에 챌린지 ID를 붙이고, 참여 활동에는 대상 일자와 회차를 남긴다. 참여 가능 여부와 참여 상태는 행동 직전 기준이다.

| 화면·행동 | 이벤트 | 구분 기준 |
| --- | --- | --- |
| 목록·소개 | `challenge_list_viewed`, `challenge_impression`, `challenge_card_clicked`, `challenge_card_flipped`, `challenge_viewed` | 모집 전·모집 중·진행 중·종료, 카드 뒤집기와 실제 상세 진입 분리 |
| 신청 | `challenge_apply_clicked`, `challenge_agreement_changed`, `challenge_application_completed`, `challenge_application_cancelled` | 본문·고정 버튼, 로그인·구독 필요·이미 신청·시작 후 차단. 기존 신청 철회 성공과 신청창 닫기 구분 |
| 참여 홈 | `challenge_start_prompt_viewed`, `challenge_tab_changed`, `challenge_dashboard_viewed`, `challenge_progress_viewed` | 시작 알림, 탭, 참여 요약·일별 체크 목록·진행률 |
| 오늘의 활동 | `challenge_daily_viewed`, `daily_guide_viewed`, `daily_guide_mode_changed`, `daily_comments_opened` | 가이드·첫날 각오 다시보기 전환과 전체 코멘트 이동 구분 |
| 코멘트 탐색 | `challenge_comments_viewed`, `comment_date_selected`, `comment_expanded`, `comment_replies_toggled` | 날짜, 펼침·접힘, 답글 영역 열기 |
| 작성·수정 | `comment_editor_opened`, `challenge_activity_started`, `comment_source_selected`, `comment_quote_changed`, `comment_visibility_changed` | 신규·수정, 뉴스레터·글 선택, 인용 추가·제거, 공개 설정. 인증 가능한 상태에서 처음 유효한 내용을 입력하면 활동 시작 |
| 등록·소통 | `challenge_comment_created`, `challenge_comment_updated`, `comment_like_changed`, `comment_reply_created` | 저장 성공, 좋아요 추가·해제, 답글 등록. 내용과 인용문은 제외 |
| 인증·완주 | `challenge_attendance_completed`, `challenge_completed` | 서버가 해당 일자 최초 인증을 인정할 때와 완주를 인정할 때 각각 한 번. 한 코멘트로 두 조건을 충족할 수 있다. |
| 후기 | `challenge_reviews_viewed`, `challenge_review_created`, `challenge_review_updated` | 전체·내 후기, 최초 저장·수정 |
| 인증서 | `challenge_certificate_viewed`, `certificate_download_requested`, `certificate_saved` | 챌린지 인증서 화면과 내 챌린지 모달 구분. 저장 결과를 확인할 수 있을 때만 성공 기록 |

### 앱·알림·매일메일

| 화면·행동 | 이벤트 | 구분 기준 |
| --- | --- | --- |
| 앱 설치 | `app_install_prompt_viewed`, `app_install_clicked`, `app_install_dismissed`, `store_qr_viewed` | 추천·랜딩·모바일 안내, 스토어 종류, 나중에·닫기. 스토어 이동을 설치로 세지 않는다. |
| 앱 진입 | `app_opened`, `force_update_viewed`, `update_store_clicked`, `external_browser_requested` | 일반 실행·알림·딥링크, 앱 버전, 외부 이동 종류 |
| 알림 권한 | `notification_permission_requested`, `notification_permission_result`, `device_settings_opened` | 최초 요청과 기기 설정 복귀 후 변경을 구분한다. 상태 재조회는 새 요청에서 제외 |
| 알림 수신 | `notification_settings_viewed`, `notification_setting_changed`, `notification_opened` | 전체·분류별 켜기와 끄기, 알림 종류, 발송 건 식별자. 목적지 도달은 화면 방문으로 확인 |
| 매일메일 소개·구독 | `maeil_mail_landing_viewed`, `maeil_mail_track_changed`, `maeil_mail_setting_opened`, `maeil_mail_setting_updated` | 자동 이동은 제외하고 매일메일 도착 화면에서 기록한다. 봄봄 복귀 경로, 관심 분야 선택·해제, 신규·설정 변경. 로그인 복귀와 구독·해지는 공통 구독 이벤트 사용 |
| 매일메일 답안 | `maeil_mail_answer_opened`, `maeil_mail_answer_started`, `maeil_mail_answer_submitted`, `maeil_mail_answer_viewed` | 작성창, 첫 입력, 제출 성공, 해설 표시. 바로 보기와 제출 후 이동, 내 답안 표시 여부를 구분 |

### 평가·경품·콘텐츠·고객 지원

| 화면·행동 | 이벤트 | 구분 기준 |
| --- | --- | --- |
| 문해력 평가 | `literacy_quiz_viewed`, `literacy_quiz_started`, `literacy_question_changed`, `literacy_answer_selected`, `literacy_quiz_paused`, `literacy_quiz_resumed`, `literacy_quiz_completed` | 일반·공유 유입, 문항 번호, 최초 선택·변경, 화면 이탈·복귀, 제출 성공. 답 자체는 제외 |
| 결과·복습 | `literacy_result_viewed`, `literacy_nickname_registered`, `literacy_share_requested`, `literacy_result_shared`, `literacy_review_opened`, `literacy_restart_clicked`, `literacy_attempt_claimed` | 공유 수단과 확인 가능한 결과, 가입 후 풀이 연결. 추천 뉴스레터와 둘러보기는 공통 선택 이벤트로 연결 |
| 경품 이벤트 | `event_viewed`, `event_notification_clicked`, `event_apply_clicked`, `captcha_checked`, `event_queue_joined`, `event_queue_state_viewed`, `event_queue_cancelled` | 알림 버튼 이후 로그인·설정·스토어·QR 안내로 분기한 경로, 참여 검증 통과 여부, 미등록·대기·준비·발급·소진. 상태가 그대로인 반복 조회는 제외 |
| 경품 수령 | `event_coupon_issued`, `coupon_download_requested`, `coupon_saved`, `event_share_form_clicked` | 신규 발급과 재조회 구분, 저장 전 닫기 경고와 저장 요청, 외부 참여 양식 이동 |
| 블로그 | `blog_viewed`, `blog_post_clicked`, `blog_post_viewed`, `blog_link_copied`, `blog_scroll_to_top` | 대표 글·목록, 게시물 ID, 링크 복사 성공 |
| 공지·안내 | `notice_banner_viewed`, `notice_banner_dismissed`, `notice_list_viewed`, `notice_viewed` | 대표 공지와 목록, 공지 ID. 개인정보 처리방침·로그인 안내·점검 화면은 공통 화면 규칙 적용 |
| 자주 묻는 질문 | `support_viewed`, `faq_category_changed`, `faq_toggled` | 전체·분류, 질문 ID와 펼침·접힘. 매일메일 안내도 서비스로 구분 |
| 문의 목록·대화 | `inquiry_list_viewed`, `inquiry_started`, `inquiry_created`, `inquiry_room_viewed`, `inquiry_message_sent`, `inquiry_message_deleted`, `inquiry_latest_clicked` | 신규 대화와 후속 메시지, 과거 내역 추가 조회, 최신 메시지 이동. 첫 메시지로 생성한 방을 후속 발송으로 중복 집계하지 않는다. |
| 문의 첨부 | `inquiry_image_attached`, `inquiry_image_removed`, `inquiry_image_uploaded`, `inquiry_image_previewed` | 파일 선택·붙여넣기, 개수, 업로드 결과. 원본과 파일 정보는 제외 |

### 연결과 수집 경계

- 웹 화면의 행동은 웹에서, 기기 권한·알림 열기·네이티브 저장 결과는 앱에서 보낸다. 웹뷰에서 로그인 결과나 알림 이동을 전달받아도 같은 사건을 다시 보내지 않는다. 비회원은 SDK가 발급한 임의 식별자로 집계한다.
- 로그인한 회원은 웹과 앱에서 같은 식별자를 쓴다. 분석 전용 식별자가 없으면 회원 ID를 문자열로 사용한다. 로그인 직전의 익명 활동을 해당 회원에게 연결하고 로그아웃·탈퇴·계정 전환 시 이전 회원과의 연결을 끊는다. 회원 ID 외에 이메일이나 닉네임 등 프로필 값은 보내지 않는다.
- 이메일, 닉네임, 생년월일, 검색어, 글 제목·본문, 선택 문장, 메모, 답안, 문의, 쿠폰, 인증 정보, 입력값과 오류 원문은 보내지 않는다. 외부 구독 주소에는 이메일과 이름이 들어갈 수 있다. 자동 속성을 포함해 주소·참조 주소·공유 코드 대신 정해진 화면명과 출처만 허용한다.
- 웹과 웹뷰에서 경로별 조회·이탈과 클릭을 자동 수집한다. 경로는 라우터에 등록한 형식으로 바꾸고 클릭은 태그와 위치만 남긴다. 입력란, 본문, 메모 목록, 프로필, 문의 대화, 리워드는 클릭 수집에서 제외한다. 앱 자체 화면은 로그인·닫기·업데이트 버튼만 허용한다. 세션 녹화는 사용하지 않는다. 앞의 업무별 이벤트는 허용할 속성을 정해 별도로 구현하고 자동 클릭과 합산하지 않는다.
- 활성 시간은 화면이 보이고 앱이 전면에 있는 시간만 더한다. 장시간 무입력 제외 기준은 시범 측정 후 정한다. 이탈 이벤트가 빠져도 본문 진입은 분모에 남긴다.

### 서버 확인이 필요한 성과

서버 발행 여부와 서비스 간 식별자 연동은 미확정이다. 아래 조건을 입증하는 응답이나 서버 기록이 있으면 한 주체만 전송한다. 확인할 수 없는 성과는 미측정으로 표시한다.

| 이벤트 | 인정 조건 | 확인 전 볼 수 있는 지표 |
| --- | --- | --- |
| `newsletter_subscription_completed` | 해당 회원의 구독이 확정됨. 매일메일처럼 직접 성공 응답을 받으면 그 결과를 사용 | 구독 절차 시작률 |
| `newsletter_first_received` | 회원과 뉴스레터 조합의 최초 실제 수신. 첫 화면 조회와 구분 | 수신한 글의 열람률 |
| `streak_milestone_reached`, `streak_broken` | 방어 규칙까지 적용한 뒤 연속 기록이 목표에 도달하거나 중단됨 | 연속 읽기 영역 조회와 도움말 사용 |
| `notification_sent` | 발송 성공을 확인하고 알림 열기와 같은 발송 건으로 연결 가능 | 알림으로 진입한 사용자 수. 실제 기기 수신율은 별도 확인 필요 |

## 검증 기준

설계 확정 전, 새 경로나 계약이 발견됐을 때, 배포 직전에 화면별 표와 실제 진입 경로를 다시 대조한다. 표의 각 행은 해당 화면을 조작해 전송 내역에서 사건명·속성·횟수를 확인한다. 아래는 여러 화면에 걸치거나 오집계하기 쉬운 경우다.

- 웹과 앱에서 같은 알림으로 진입하면 열기 한 건과 목적지 방문이 연결되는지 확인한다. 계정을 바꾼 뒤 이전 회원의 활동에 이어지지 않아야 한다.
- 가입 추천에서 구독 창만 열고 돌아온 경우와 직접 구독에 성공한 경우를 비교한다. 전자에는 구독 완료가 없어야 한다.
- 오늘·검색·북마크·메모에서 같은 글을 연 뒤 출처가 보존되는지 확인한다. 미적립, 재열람, 가이드에서 일반 글 적립 수가 늘지 않아야 한다.
- 일반 글과 가이드에서 새 선택으로 메모를 만들고 여러 번 자동 저장한다. 메모만 지울 때와 표시 전체를 지울 때 결과가 달라야 한다.
- 마이페이지에서 아래쪽 통계를 보기 전과 본 후, 월 변경과 같은 월 재조회, 데이터 없음과 실패를 비교한다. 보이지 않은 통계에는 노출이 없어야 한다.
- 챌린지 같은 날의 첫 인증과 추가 코멘트, 경품 대기열 반복 조회에서 인증·완주·발급이 중복되지 않는지 확인한다.
- 실제 전송 내용에서 구독 주소, 개인 기록과 문의 첨부 정보가 자동 속성에도 없는지 확인한다. 서버 성과는 운영 연동 기록과 대조하기 전까지 검증된 수치로 사용하지 않는다.
