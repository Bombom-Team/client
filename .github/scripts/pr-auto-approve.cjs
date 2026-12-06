// PR이 머지 가능 규칙을 충족하면 github-actions[bot]으로 승인하고, 규칙이 깨지면 그 승인을 철회한다.
// 규칙 설명의 원본: .ai/review/README.md의 "자동 승인"

const APPROVE_MARKER = '<!-- PR_AUTO_APPROVE -->';
const BOT_LOGIN = 'github-actions[bot]';
const CLAUDE_REVIEW_WORKFLOW = 'Claude PR Review';
// pull_request로 돌지만 CI가 아닌 workflow
const NON_CI_WORKFLOWS = new Set([
  CLAUDE_REVIEW_WORKFLOW,
  'PR Auto Approve',
  'PR Open Notifications',
  'PR Review Request Notifications',
]);
const PASSING_CONCLUSIONS = new Set(['success', 'neutral', 'skipped']);
const CLAUDE_COMMENT_MARKER = '<!-- CODEX_REVIEW_COMMENT -->';
const REVIEW_META_PATTERN = /<!-- REVIEW_META\n([\s\S]*?)\n-->/;
// 현재 형식: "**<picture>…</picture> Major** · …", 이전 형식: "_⚠️ Potential issue_ | _🟠 Major_"
const CODERABBIT_BLOCKING_PATTERN = /\*\*[^*\n]*\b(Critical|Major)\*\*|_(?:🔴 Critical|🟠 Major)_/;

const REVIEW_THREADS_QUERY = `
  query($owner: String!, $repo: String!, $number: Int!, $cursor: String) {
    repository(owner: $owner, name: $repo) {
      pullRequest(number: $number) {
        reviewThreads(first: 100, after: $cursor) {
          pageInfo { hasNextPage endCursor }
          nodes {
            isResolved
            comments(first: 1) {
              nodes { body author { login } pullRequestReview { databaseId } }
            }
          }
        }
      }
    }
  }
`;

const toLogin = (login) => (login ?? '').replace(/\[bot\]$/, '');

const findPullNumber = async ({ github, owner, repo, payload }) => {
  if (payload.pull_request) {
    return payload.pull_request.number;
  }
  const headSha = payload.workflow_run?.head_sha ?? payload.check_run?.head_sha;
  if (!headSha) {
    return null;
  }
  const { data } = await github.request('GET /repos/{owner}/{repo}/commits/{commit_sha}/pulls', {
    owner,
    repo,
    commit_sha: headSha,
  });
  return data.find((pull) => pull.state === 'open' && pull.head.sha === headSha)?.number ?? null;
};

const getReviewThreads = async ({ github, owner, repo, number }) => {
  const threads = [];
  let cursor = null;
  do {
    const result = await github.graphql(REVIEW_THREADS_QUERY, { owner, repo, number, cursor });
    const { nodes, pageInfo } = result.repository.pullRequest.reviewThreads;
    threads.push(
      ...nodes.map((node) => {
        const firstComment = node.comments.nodes[0];
        return {
          isResolved: node.isResolved,
          author: toLogin(firstComment?.author?.login),
          body: firstComment?.body ?? '',
          reviewId: firstComment?.pullRequestReview?.databaseId ?? null,
        };
      }),
    );
    cursor = pageInfo.hasNextPage ? pageInfo.endCursor : null;
  } while (cursor);
  return threads;
};

const checkPullRequest = ({ pull, owner, repo }) => {
  const failures = [];
  if (pull.state !== 'open') failures.push('닫힌 PR입니다.');
  if (pull.draft) failures.push('draft PR입니다.');
  if (pull.base.ref !== 'dev') failures.push(`대상 브랜치가 dev가 아닙니다(${pull.base.ref}).`);
  if (pull.head.repo?.full_name !== `${owner}/${repo}`) failures.push('fork PR입니다.');
  return failures;
};

const checkWorkflowRuns = async ({ github, owner, repo, headSha }) => {
  const runs = await github.paginate('GET /repos/{owner}/{repo}/actions/runs', {
    owner,
    repo,
    head_sha: headSha,
    event: 'pull_request',
    per_page: 100,
  });
  const latestRunByName = new Map();
  runs.forEach((run) => {
    const latest = latestRunByName.get(run.name);
    if (!latest || new Date(run.created_at) > new Date(latest.created_at)) {
      latestRunByName.set(run.name, run);
    }
  });

  const failures = [];
  latestRunByName.forEach((run, name) => {
    if (name === CLAUDE_REVIEW_WORKFLOW) {
      if (run.status !== 'completed') failures.push('Claude 리뷰가 진행 중입니다.');
      return;
    }
    if (NON_CI_WORKFLOWS.has(name)) return;
    if (run.status !== 'completed') {
      failures.push(`CI \`${name}\`가 아직 끝나지 않았습니다.`);
    } else if (!PASSING_CONCLUSIONS.has(run.conclusion)) {
      failures.push(`CI \`${name}\`가 통과하지 못했습니다(${run.conclusion}).`);
    }
  });
  return failures;
};

const checkCodeRabbit = async ({ github, owner, repo, headSha, threads }) => {
  const { data } = await github.request('GET /repos/{owner}/{repo}/commits/{ref}/check-runs', {
    owner,
    repo,
    ref: headSha,
    check_name: 'CodeRabbit',
  });
  const checkRun = data.check_runs.find((run) => run.app?.slug === 'coderabbitai');
  if (!checkRun) return ['CodeRabbit이 아직 최신 커밋을 리뷰하지 않았습니다.'];
  if (checkRun.status !== 'completed') return ['CodeRabbit 리뷰가 진행 중입니다.'];

  const unresolvedCount = threads.filter(
    (thread) =>
      thread.author === 'coderabbitai' &&
      !thread.isResolved &&
      CODERABBIT_BLOCKING_PATTERN.test(thread.body.slice(0, 600)),
  ).length;
  return unresolvedCount > 0
    ? [`CodeRabbit의 Critical·Major 지적 ${unresolvedCount}개가 resolve되지 않았습니다.`]
    : [];
};

const parseClaudeMeta = (review) => {
  const match = REVIEW_META_PATTERN.exec(review.body ?? '');
  if (!match) return null;
  try {
    const meta = JSON.parse(match[1]);
    return meta.source === 'claude' ? meta : null;
  } catch {
    return null;
  }
};

const checkClaudeReview = ({ reviews, threads }) => {
  // 자동 리뷰는 github-actions[bot], skill로 게시한 리뷰는 게시한 사람 계정으로 달린다.
  const claudeReviews = reviews
    .map((review) => ({ review, meta: parseClaudeMeta(review) }))
    .filter(({ meta }) => meta);
  const latest = claudeReviews.at(-1);
  if (!latest) return ['Claude 리뷰가 아직 없습니다.'];

  const blockingCount = latest.meta.findings.filter(
    (finding) => finding.severity === 'critical' || finding.severity === 'major',
  ).length;
  if (blockingCount === 0) return [];

  const reviewThreads = threads.filter(
    (thread) => thread.reviewId === latest.review.id && thread.body.includes(CLAUDE_COMMENT_MARKER),
  );
  if (reviewThreads.length < blockingCount) {
    return [
      `Claude의 Critical·Major 지적 ${blockingCount - reviewThreads.length}개가 코드 줄 코멘트로 달리지 않아 해결 여부를 확인할 수 없습니다. 고친 뒤 \`claude-review\` 라벨로 다시 리뷰받아 주세요.`,
    ];
  }
  const unresolvedCount = reviewThreads.filter((thread) => !thread.isResolved).length;
  return unresolvedCount > 0
    ? [`Claude의 Critical·Major 지적 ${unresolvedCount}개가 resolve되지 않았습니다.`]
    : [];
};

const approve = ({ github, owner, repo, number, headSha }) =>
  github.request('POST /repos/{owner}/{repo}/pulls/{pull_number}/reviews', {
    owner,
    repo,
    pull_number: number,
    commit_id: headSha,
    event: 'APPROVE',
    body: [
      '✅ 머지 가능 규칙을 모두 충족해 자동으로 승인합니다.',
      '',
      '- CI가 모두 통과했습니다.',
      '- CodeRabbit의 Critical·Major 지적이 모두 resolve되었습니다.',
      '- Claude 리뷰의 Critical·Major 지적이 모두 resolve되었습니다.',
      '',
      '<sub>조건이 깨지면 이 승인은 자동으로 철회됩니다.</sub>',
      '',
      APPROVE_MARKER,
    ].join('\n'),
  });

const dismiss = ({ github, owner, repo, number, reviewId, failures }) =>
  github.request('PUT /repos/{owner}/{repo}/pulls/{pull_number}/reviews/{review_id}/dismissals', {
    owner,
    repo,
    pull_number: number,
    review_id: reviewId,
    message: `자동 승인 조건이 깨져 승인을 철회합니다. ${failures.join(' ')}`,
  });

module.exports = async ({ github, context, core }) => {
  const { owner, repo } = context.repo;
  const number = await findPullNumber({ github, owner, repo, payload: context.payload });
  if (!number) {
    core.info('이벤트에 연결된 열린 PR이 없습니다.');
    return;
  }

  const { data: pull } = await github.request('GET /repos/{owner}/{repo}/pulls/{pull_number}', {
    owner,
    repo,
    pull_number: number,
  });
  const headSha = pull.head.sha;
  const reviews = await github.paginate('GET /repos/{owner}/{repo}/pulls/{pull_number}/reviews', {
    owner,
    repo,
    pull_number: number,
    per_page: 100,
  });
  const activeApprovals = reviews.filter(
    (review) =>
      review.user?.login === BOT_LOGIN &&
      review.state === 'APPROVED' &&
      (review.body ?? '').includes(APPROVE_MARKER),
  );

  let failures = checkPullRequest({ pull, owner, repo });
  if (failures.length === 0) {
    const threads = await getReviewThreads({ github, owner, repo, number });
    failures = [
      ...(await checkWorkflowRuns({ github, owner, repo, headSha })),
      ...(await checkCodeRabbit({ github, owner, repo, headSha, threads })),
      ...checkClaudeReview({ reviews, threads }),
    ];
  }

  core.info(`PR #${number} (${headSha.slice(0, 7)})`);
  failures.forEach((failure) => core.info(`- ${failure}`));

  if (failures.length === 0) {
    if (activeApprovals.length > 0) {
      core.info('이미 자동 승인된 PR입니다.');
      return;
    }
    await approve({ github, owner, repo, number, headSha });
    core.info('자동 승인했습니다.');
    return;
  }

  for (const review of activeApprovals) {
    await dismiss({ github, owner, repo, number, reviewId: review.id, failures });
    core.info(`자동 승인(${review.id})을 철회했습니다.`);
  }
};
