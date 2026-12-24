const MAX_ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 10_000;
const RETRY_DELAY_MS = 1_000;

const fetchJson = async (url: string): Promise<unknown> => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
};

/** 빌드 중 API를 조회합니다. 실패하면 간격을 늘려 가며 다시 시도합니다. */
export const fetchJsonWithRetry = async (url: string) => {
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      return await fetchJson(url);
    } catch (error) {
      lastError = error;
      if (attempt < MAX_ATTEMPTS) {
        await new Promise((resolve) =>
          setTimeout(resolve, RETRY_DELAY_MS * attempt),
        );
      }
    }
  }

  throw lastError;
};

// GitHub Actions 실행 화면에 경고로 표시되도록 workflow command 형식으로 출력합니다.
export const warn = (title: string, message: string) => {
  console.warn(`::warning title=${title}::${message}`);
};
