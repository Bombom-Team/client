import { describe, expect, it } from 'vitest';
import {
  getBomiCompositeImageUrls,
  getBomiReferenceErrorMessage,
} from '../src/pages/bomi/utils/bomiReferenceImage';

describe('봄이 기준 이미지 합성', () => {
  it('깜빡임을 빼고 zIndex 오름차순으로 합성할 주소를 고른다', () => {
    expect(
      getBomiCompositeImageUrls([
        { imageUrl: 'hair', zIndex: 50, role: 'BASE' },
        { imageUrl: 'blink', zIndex: 61, role: 'BLINK' },
        { imageUrl: 'body', zIndex: 7, role: 'BASE' },
        { imageUrl: 'face', zIndex: 60, role: 'BASE' },
      ]),
    ).toEqual(['body', 'hair', 'face']);
  });

  it('로컬에서 실패하면 S3 CORS가 없어 정상이라고 안내한다', () => {
    expect(getBomiReferenceErrorMessage('localhost')).toContain('S3 CORS');
    expect(getBomiReferenceErrorMessage('admin.bombom.news')).not.toContain(
      'S3 CORS',
    );
  });
});
