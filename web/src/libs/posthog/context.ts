import type { ProductProperties } from './events';

interface Visit {
  id?: string;
  screen: string;
  pathname: string;
  source: string;
  originId?: string;
  seen: Set<string>;
}

const visits = new Map<string, Visit>();
let current: Visit | undefined;
let selection: ProductProperties | undefined;

export const newTrackingId = () => globalThis.crypto?.randomUUID?.();

// 주소는 다음 화면을 불러오기 전에 먼저 바뀐다. 이전 화면의 이벤트가 섞이지 않도록 화면이 교체될 때만 호출한다.
export const enterVisit = (screen: string, pathname: string) => {
  const id = newTrackingId();
  current = {
    id,
    screen,
    pathname,
    source: current?.screen ?? 'direct',
    originId: current?.id,
    seen: new Set(),
  };
  if (id) visits.set(id, current);
};

export const getVisit = () => current;

// 화면을 떠난 뒤 확정되는 이벤트는 시작할 때 받은 방문 ID로 원래 화면을 찾는다.
export const findVisit = (id: unknown) =>
  typeof id === 'string' ? visits.get(id) : undefined;

export const rememberSelection = (properties: ProductProperties) => {
  selection = properties;
};

export const consumeSelection = () => {
  const value = selection;
  selection = undefined;
  return value;
};

export const isFirstExposure = (key: string, visit = current) => {
  if (!visit) return true;
  if (visit.seen.has(key)) return false;
  visit.seen.add(key);
  return true;
};
