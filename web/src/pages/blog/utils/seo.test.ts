import { createBlogPostingSchema, getPublishedTime } from './seo';
import type { PostDetail } from '@/pages/blog/types/post';

const URL = 'https://www.bombom.news/blog/post/1/제목';

const POST: PostDetail = {
  title: '제목',
  content: JSON.stringify({
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: '본문' }] }],
  }),
  categoryName: '인사이트',
  publishedAt: '2026-12-02T23:29:40.576792',
  hashTags: ['경제', '트렌드'],
};

describe('getPublishedTime', () => {
  it('시간대가 없는 발행 시각에 한국 시간대를 붙인다', () => {
    expect(getPublishedTime(POST.publishedAt)).toBe(
      '2026-12-02T23:29:40.576792+09:00',
    );
  });
});

describe('createBlogPostingSchema', () => {
  it('전달받은 대표 URL과 시간대가 있는 발행 시각을 넣는다', () => {
    const schema = JSON.parse(createBlogPostingSchema(POST, URL));

    expect(schema.url).toBe(URL);
    expect(schema.mainEntityOfPage['@id']).toBe(URL);
    expect(schema.datePublished).toBe('2026-12-02T23:29:40.576792+09:00');
  });

  it('썸네일이 없으면 image를 넣지 않는다', () => {
    expect(JSON.parse(createBlogPostingSchema(POST, URL))).not.toHaveProperty(
      'image',
    );
  });
});
