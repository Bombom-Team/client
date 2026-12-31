import { getBlogPostPath, getBlogPostUrl } from './url';

describe('getBlogPostPath', () => {
  it('제목을 slug로 바꿔 글 경로를 만든다', () => {
    expect(getBlogPostPath(41, '내 주식은 왜 오르내릴까?')).toBe(
      '/blog/post/41/내-주식은-왜-오르내릴까',
    );
  });

  it('제목으로 slug를 만들 수 없으면 글 id를 대신 쓴다', () => {
    expect(getBlogPostPath(41, '🌸')).toBe('/blog/post/41/41');
  });
});

describe('getBlogPostUrl', () => {
  it('글 경로에 사이트 주소를 붙인다', () => {
    expect(getBlogPostUrl(31, 'Coming Soon')).toBe(
      'https://www.bombom.news/blog/post/31/coming-soon',
    );
  });
});
