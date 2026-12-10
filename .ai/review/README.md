# 🤖 AI PR 리뷰 — 팀 가이드

이 저장소의 PR은 두 경로로 AI 리뷰를 받습니다. 두 경로 모두 이 폴더의 리뷰 정책과
[CONVENTIONS.md의 Frontend coding standards](../CONVENTIONS.md#frontend-coding-standards)를 기준으로 리뷰합니다.

AI 리뷰는 보조 도구입니다. 헛짚는 지적도, 놓치는 버그도 있습니다. 사람 리뷰를 대체하지
않습니다.

---

## TL;DR — 팀원이 알아야 할 것

| 하고 싶은 것 | 방법 |
| --- | --- |
| 자동 리뷰 받기·건너뛰기 | CodeRabbit이 PR을 자동 리뷰합니다. 대상 branch, 제외 조건(draft, 제목 키워드)은 `.coderabbit.yaml`의 `auto_review`를 확인합니다 |
| Claude 자동 리뷰 받기 | draft가 아닌 PR을 열거나 push하면 `claude-pr-review.yml`이 리뷰를 게시합니다. push 없이 다시 받으려면 PR에 `claude-review` 라벨을 답니다 |
| Claude 리뷰를 채팅으로 받기 | Claude Code에서 `ai-review-workflow` skill로 PR 리뷰를 요청합니다. GitHub 게시는 명시적으로 요청할 때만 합니다 |
| 자동 승인 받기 | [3. 자동 승인](#3-자동-승인)의 조건을 채우면 `github-actions[bot]`이 승인합니다 |
| 리뷰 정확도 높이기 | PR 본문 `👀 Review Point`에 확인할 지점을 구체적으로 적습니다 |
| 봇 지적이 틀렸을 때 | 해당 코멘트에 근거와 함께 답글을 답니다. 같은 오탐이 반복되면 발생 조건과 반례를 `false-positives.md`에 추가합니다 |

---

## 1. 리뷰 경로

| 경로 | 트리거 | 게시 |
| --- | --- | --- |
| CodeRabbit | PR 자동 리뷰. 조건은 `.coderabbit.yaml` | `coderabbitai[bot]` 리뷰 |
| Claude 자동 (`.github/workflows/claude-pr-review.yml`) | PR 열림·push·draft 해제, `claude-review` 라벨 | `.github/scripts/publish-codex-review.sh`가 `COMMENT`로 게시 |
| Claude 수동 (`ai-review-workflow` skill) | 채팅 요청 | 기본은 채팅 결과만. 게시 요청 시 `.github/scripts/publish-codex-review.sh`가 게시 |

Claude 리뷰의 게시 정책(COMMENT, 조건부 APPROVE, `ALLOW_APPROVE`)은 skill의
"Review Event Decision"과 publisher가 원본입니다.

---

## 2. 리뷰 결과 다루기

- 지적이 맞다 → 고쳐서 push합니다.
- 지적이 틀렸다 → 근거와 함께 답글로 반박합니다. 반복되는 오탐만 `false-positives.md`에
  추가합니다. 답글이 없다는 이유만으로 지적을 수용된 규칙으로 보지 않습니다.
  - Claude 지적에 단 반박은 다음 Claude 리뷰(push 또는 `claude-review` 라벨)의 검증자가 읽습니다.
    합당하면 "💬 반박 수용"으로 닫고 다시 지적하지 않으며, 자동 승인도 막지 않습니다. 받아들이지
    않으면 리뷰의 "리뷰하면서 확인한 내용"에 이유를 적습니다. 스레드를 직접 resolve해도 됩니다.
- 같은 문제가 반복된다 → 리뷰 규칙을 늘리기보다 테스트나
  [CONVENTIONS.md의 Frontend coding standards](../CONVENTIONS.md#frontend-coding-standards) 규칙으로 옮깁니다.

---

## 3. 자동 승인

`.github/workflows/pr-auto-approve.yml`이 dev 대상 PR을 다시 평가하고, 아래 조건을 모두 채우면
`github-actions[bot]`으로 승인합니다. 판단 로직의 원본은 `.github/scripts/pr-auto-approve.cjs`입니다.

- 최신 커밋의 CI(리뷰·알림 workflow 제외)가 모두 통과했습니다.
- Claude가 최신 커밋을 리뷰했고, 그 리뷰의 Critical·Major 코멘트 스레드가 모두 resolve되었습니다.
  이전 리뷰의 Critical·Major 지적을 검증자가 아직 고쳐지지 않았다고 보면, 처음 지적한 스레드가
  resolve될 때까지 승인하지 않습니다. 자동 리뷰(`github-actions[bot]`)만 이 조건에 씁니다.
- CodeRabbit이 단 Critical·Major 코멘트 스레드가 모두 resolve되었습니다. CodeRabbit 리뷰가 끝나기를
  기다리지는 않습니다.

조건이 깨지면(새 push로 CI·Claude 리뷰 대기, CI 실패, 새 Critical·Major 지적 등) 봇이 자기 승인을
철회합니다. Minor 지적은 승인을 막지 않습니다.

이 조건은 봇의 자동 승인 기준입니다. 사람이 직접 승인하면 조건과 관계없이 그 승인이 유효하고, 봇은
사람의 승인을 철회하지 않습니다.

알아둘 점:

- 저장소 설정의 "Allow GitHub Actions to create and approve pull requests"가 켜져 있어야 승인할
  수 있습니다.
- Claude 리뷰가 끝나면 `claude-pr-review.yml`의 마지막 job이 바로 다시 평가합니다.
- CI·CodeRabbit이 끝났을 때의 재평가(`workflow_run`, `check_run`)는 이 workflow가 기본
  브랜치(main)에 반영된 뒤부터 동작합니다. 그전에는 PR 갱신, Claude 리뷰 완료, 사람이 남긴 리뷰·답글
  때 평가합니다.
- 스레드 resolve는 GitHub Actions를 실행하지 않습니다. 지적을 반박하고 resolve했다면 그 스레드나
  다른 코드 줄 코멘트에 답글을 달거나, 다음 push 때 다시 평가됩니다.
- Claude 리뷰어가 모두 실패하면 리뷰 결과 대신 "만들어지지 않았다"는 코멘트가 달리고 자동 승인도
  되지 않습니다. `claude-review` 라벨로 다시 리뷰받습니다.
- 봇 승인은 `GITHUB_TOKEN`으로 남겨서 다른 workflow를 깨우지 않습니다. 그래서 디스코드 승인 알림
  (`pr-approved-notify.yml`)이 가지 않습니다.

---

## 4. 파일별 역할

| 파일 | 역할 | 읽는 곳 |
| --- | --- | --- |
| `REVIEW.md` | 무엇을 어떤 근거로 지적할지, 심각도 기준 | CodeRabbit, Claude skill |
| `false-positives.md` | 알려진 오탐과 적용 조건 | CodeRabbit, Claude skill |
| `reviewers/` | Claude 자동 리뷰의 관점 리뷰어(구조·목표 달성·영향 범위)와 검증자 지침 | `claude-pr-review.yml` |

구현 규칙은 이 폴더에 두지 않습니다. 규칙을 바꾸려면
[CONVENTIONS.md의 Frontend coding standards](../CONVENTIONS.md#frontend-coding-standards)를 수정합니다.

초기 리뷰 규칙과 오탐 목록은 `woowacourse-teams/2025-bom-bom` PR 코멘트 2,100여 개를
분석해 작성했습니다.

## 5. 알아두면 좋은 점

- Claude 리뷰 본문 끝의 `<!-- REVIEW_META ... -->` 주석과 inline 코멘트의
  `<!-- CODEX_REVIEW_COMMENT -->` 마커는 이전 리뷰 이슈 추적에 쓰이므로 **편집·삭제하지
  마세요.**
