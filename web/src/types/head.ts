// web/scripts/prerender.ts(webpack 빌드)에서도 import합니다. 다른 모듈을 import하지 않습니다.

// route head와 빌드 때 생성하는 HTML이 같은 head를 쓰도록, 두 곳에서 공통으로 쓰는 head 형태입니다.
export type PageHeadMeta =
  | { title: string }
  | { name: string; content: string }
  | { property: string; content: string };

export interface PageHead {
  meta: PageHeadMeta[];
  links: { rel: string; href: string }[];
  scripts: { type: string; children: string }[];
}
