// 각 이벤트가 반환하는 필드만 전송하며 호출부의 타입도 여기서 결정한다.
const EVENT_FILTERS = {
  sign_up: ({ method }: Record<string, unknown>) =>
    method === 'oauth' ? ({ method } as const) : null,
  article_read_completed: ({
    article_id: articleId,
  }: Record<string, unknown>) =>
    typeof articleId === 'number' &&
    Number.isSafeInteger(articleId) &&
    articleId > 0
      ? { article_id: articleId }
      : null,
};

export type PostHogEventName = keyof typeof EVENT_FILTERS;
export type PostHogEventProperties<Name extends PostHogEventName> = NonNullable<
  ReturnType<(typeof EVENT_FILTERS)[Name]>
>;

const isPostHogEvent = (name: string): name is PostHogEventName =>
  Object.prototype.hasOwnProperty.call(EVENT_FILTERS, name);

export const filterEventProperties = (
  name: string,
  properties: Record<string, unknown>,
) => (isPostHogEvent(name) ? EVENT_FILTERS[name](properties) : null);
